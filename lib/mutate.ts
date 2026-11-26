import { findProgramExercise, healthOf, normalizeWorkout } from "@/lib/health"
import type {
  Activation,
  BotName,
  CommandState,
  FeedItem,
  HealthState,
  Priority,
  QueueItem,
  Savings,
  ScheduleBlock,
  WatchStatus,
  WorkoutItem,
} from "@/lib/types"

const BOTS = new Set<BotName>(["neo", "ops", "ace", "system", "rj"])
const STATUSES = new Set<WatchStatus>(["active", "watch", "hold", "clear", "shipped"])
const KINDS = new Set<Activation["kind"]>(["activation", "deadline", "shipment"])
const LANES = new Set<QueueItem["lane"]>(["workshop", "date"])

export type BriefingPush = {
  source?: string
  headline?: string
  message?: string
  eventId?: string
  priorities?: Array<{
    id?: string
    title?: string
    detail?: string
    done?: boolean
    sensitive?: boolean
  }>
  schedule?: Array<{ id?: string; time?: string; title?: string; place?: string }>
  activations?: Array<{
    id?: string
    label?: string
    kind?: string
    status?: string
    deadline?: string
    detail?: string
  }>
  savings?: Partial<Savings>
  queue?: Array<{ id?: string; lane?: string; title?: string; when?: string; detail?: string }>
  health?: HealthPush
  notes?: Array<{ id?: string; text?: string }>
  replace?: string[]
}

export type HealthPush = {
  sample?: boolean
  recovery?: number | null
  sleepHours?: number | null
  sleepQuality?: string
  hrv?: number | null
  restingHr?: number | null
  strain?: number | null
  steps?: number | null
  note?: string
  sleepPerformance?: number | null
  respiratoryRate?: number | null
  sleepStages?: { rem?: number; deep?: number; light?: number; awake?: number } | null
  workout?: Array<{
    id?: string
    title?: string
    detail?: string
    done?: boolean
    muscle?: string
    reps?: string
    sets?: boolean[]
    setCount?: number
  }>
}

export function applyBriefing(
  state: CommandState,
  push: BriefingPush,
  now = new Date(),
): { ok: true; state: CommandState } | { ok: false; error: string } {
  const source = asBot(push.source) ?? "system"
  const replace = new Set(push.replace ?? [])
  const hasContent = Boolean(
    clip(push.headline, 180) ||
      clip(push.message, 280) ||
      push.priorities ||
      push.schedule ||
      push.activations ||
      push.savings ||
      push.queue ||
      push.health ||
      push.notes,
  )
  if (!hasContent) return { ok: false, error: "Nothing to apply" }

  const next: CommandState = {
    ...state,
    priorities: state.priorities.map((item) => ({ ...item })),
    schedule: state.schedule.map((item) => ({ ...item })),
    activations: state.activations.map((item) => ({ ...item })),
    queue: state.queue.map((item) => ({ ...item })),
    feed: state.feed.map((item) => ({ ...item })),
    notes: state.notes.map((item) => ({ ...item })),
    pinnedGames: state.pinnedGames.map((item) => ({ ...item })),
    savings: { ...state.savings },
    health: {
      ...healthOf(state.health),
      workout: healthOf(state.health).workout.map((item) => ({ ...item, sets: [...item.sets] })),
    },
    example: false,
    revision: state.revision + 1,
    updatedAt: now.toISOString(),
  }

  const headline = clip(push.headline, 180)
  if (headline) next.headline = headline

  if (push.priorities && replace.has("priorities")) {
    next.priorities = push.priorities.flatMap((item) => {
      const priority = asPriority(item, source)
      return priority ? [priority] : []
    })
  } else if (push.priorities) {
    for (const item of push.priorities) {
      const title = clip(item.title, 120)
      if (!title && !item.id) continue
      const id = clip(item.id, 80)
      const index = id ? next.priorities.findIndex((priority) => priority.id === id) : -1
      if (index >= 0) {
        const current = next.priorities[index]
        if (!current) continue
        next.priorities[index] = {
          ...current,
          title: title || current.title,
          detail: item.detail === undefined ? current.detail : clip(item.detail, 200),
          done: item.done === undefined ? current.done : Boolean(item.done),
          sensitive: item.sensitive === undefined ? current.sensitive : Boolean(item.sensitive),
          source,
        }
      } else {
        const created = asPriority(item, source)
        if (created) next.priorities.unshift(created)
      }
    }
  }
  next.priorities = next.priorities.slice(0, 12)

  if (push.schedule) {
    next.schedule = push.schedule.flatMap((item) => {
      const block = asSchedule(item)
      return block ? [block] : []
    }).slice(0, 16)
  }

  if (push.activations) {
    next.activations = push.activations.flatMap((item) => {
      const activation = asActivation(item)
      return activation ? [activation] : []
    }).slice(0, 16)
  }

  if (push.queue) {
    next.queue = push.queue.flatMap((item) => {
      const queued = asQueue(item)
      return queued ? [queued] : []
    }).slice(0, 12)
  }

  if (push.savings) next.savings = patchSavings(next.savings, push.savings)
  if (push.health) next.health = patchHealth(next.health, push.health)
  if (push.notes) next.notes = mergeNotes(next.notes, push.notes, replace.has("notes"), now)

  const message = clip(push.message, 280)
  if (message) {
    const id = clip(push.eventId, 80) || crypto.randomUUID()
    if (!next.feed.some((item) => item.id === id)) {
      const entry: FeedItem = { id, bot: source, message, at: next.updatedAt }
      next.feed.unshift(entry)
    }
  }
  if (!next.example) next.feed = next.feed.filter((item) => !item.message.startsWith("Example."))
  next.feed = next.feed.slice(0, 40)

  if (!next.headline) next.headline = state.headline
  return { ok: true, state: next }
}

export type ActionResult =
  | { ok: true; apply: (state: CommandState) => CommandState }
  | { ok: false; error: string }

export function applyAction(body: unknown, now = new Date()): ActionResult {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid body" }
  const action = (body as { action?: unknown }).action
  if (action === "toggle-priority") {
    const id = clip((body as { id?: unknown }).id, 80)
    if (!id) return { ok: false, error: "Missing priority" }
    return {
      ok: true,
      apply: (state) =>
        touch({
          ...state,
          priorities: state.priorities.map((priority) =>
            priority.id === id ? { ...priority, done: !priority.done } : priority,
          ),
        }, now),
    }
  }
  if (action === "add-priority") {
    const title = clip((body as { title?: unknown }).title, 120)
    if (!title) return { ok: false, error: "Priority needs a title" }
    const priority: Priority = {
      id: crypto.randomUUID(),
      title,
      detail: "",
      done: false,
      sensitive: false,
      source: "rj",
    }
    return {
      ok: true,
      apply: (state) =>
        touch({ ...state, priorities: [priority, ...state.priorities].slice(0, 12) }, now),
    }
  }
  if (action === "add-note") {
    const text = clip((body as { text?: unknown }).text, 200)
    if (!text) return { ok: false, error: "Note is empty" }
    return {
      ok: true,
      apply: (state) =>
        touch(
          {
            ...state,
            notes: [{ id: crypto.randomUUID(), text, at: now.toISOString() }, ...state.notes].slice(0, 20),
          },
          now,
        ),
    }
  }
  if (action === "remove-note") {
    const id = clip((body as { id?: unknown }).id, 80)
    if (!id) return { ok: false, error: "Missing note" }
    return {
      ok: true,
      apply: (state) => touch({ ...state, notes: state.notes.filter((note) => note.id !== id) }, now),
    }
  }
  if (action === "add-game") {
    const title = clip((body as { title?: unknown }).title, 80)
    const href = httpUrl((body as { href?: unknown }).href)
    const note = clip((body as { note?: unknown }).note, 140)
    if (!title) return { ok: false, error: "Game needs a title" }
    if (!href) return { ok: false, error: "Game needs an http(s) link" }
    return {
      ok: true,
      apply: (state) =>
        touch(
          {
            ...state,
            pinnedGames: [{ id: crypto.randomUUID(), title, href, note }, ...state.pinnedGames].slice(0, 12),
          },
          now,
        ),
    }
  }
  if (action === "toggle-set") {
    const id = clip((body as { id?: unknown }).id, 80)
    const index = (body as { index?: unknown }).index
    if (!id || typeof index !== "number" || !Number.isInteger(index) || index < 0 || index > 7) {
      return { ok: false, error: "Missing set" }
    }
    return {
      ok: true,
      apply: (state) => {
        const health = healthOf(state.health)
        const workout = health.workout.map((item) => ({ ...item, sets: [...item.sets] }))
        let current = workout.find((item) => item.id === id)
        if (!current) {
          const template = findProgramExercise(id)
          if (!template) return state
          current = template
          workout.unshift(current)
        }
        const sets = current.sets.map((done, setIndex) => (setIndex === index ? !done : done))
        const nextItem = { ...current, sets, done: sets.length > 0 && sets.every(Boolean) }
        return touch(
          {
            ...state,
            health: {
              ...health,
              workout: workout.map((item) => (item.id === id ? nextItem : item)).slice(0, 8),
            },
          },
          now,
        )
      },
    }
  }
  if (action === "toggle-workout") {
    const id = clip((body as { id?: unknown }).id, 80)
    if (!id) return { ok: false, error: "Missing workout" }
    return {
      ok: true,
      apply: (state) =>
        touch(
          {
            ...state,
            health: {
              ...healthOf(state.health),
              workout: healthOf(state.health).workout.map((item) =>
                item.id === id ? { ...item, done: !item.done } : item,
              ),
            },
          },
          now,
        ),
    }
  }
  if (action === "remove-game") {
    const id = clip((body as { id?: unknown }).id, 80)
    if (!id) return { ok: false, error: "Missing game" }
    return {
      ok: true,
      apply: (state) =>
        touch({ ...state, pinnedGames: state.pinnedGames.filter((game) => game.id !== id) }, now),
    }
  }
  return { ok: false, error: "Unknown action" }
}

function touch(state: CommandState, now: Date): CommandState {
  return { ...state, revision: state.revision + 1, updatedAt: now.toISOString() }
}

function asBot(value: unknown): BotName | null {
  return typeof value === "string" && BOTS.has(value as BotName) ? (value as BotName) : null
}

function asPriority(
  item: { id?: string; title?: string; detail?: string; done?: boolean; sensitive?: boolean },
  source: BotName,
): Priority | null {
  const title = clip(item.title, 120)
  if (!title) return null
  return {
    id: clip(item.id, 80) || crypto.randomUUID(),
    title,
    detail: clip(item.detail, 200),
    done: Boolean(item.done),
    sensitive: Boolean(item.sensitive),
    source: source === "rj" ? "system" : source,
  }
}

function asSchedule(item: { id?: string; time?: string; title?: string; place?: string }): ScheduleBlock | null {
  const title = clip(item.title, 120)
  const time = clip(item.time, 16)
  if (!title || !time) return null
  return { id: clip(item.id, 80) || crypto.randomUUID(), time, title, place: clip(item.place, 80) }
}

function asActivation(item: {
  id?: string
  label?: string
  kind?: string
  status?: string
  deadline?: string
  detail?: string
}): Activation | null {
  const label = clip(item.label, 120)
  if (!label) return null
  const kind = KINDS.has(item.kind as Activation["kind"]) ? (item.kind as Activation["kind"]) : "activation"
  const status = STATUSES.has(item.status as WatchStatus) ? (item.status as WatchStatus) : "watch"
  return {
    id: clip(item.id, 80) || crypto.randomUUID(),
    label,
    kind,
    status,
    deadline: clip(item.deadline, 40),
    detail: clip(item.detail, 200),
  }
}

function asQueue(item: {
  id?: string
  lane?: string
  title?: string
  when?: string
  detail?: string
}): QueueItem | null {
  const title = clip(item.title, 120)
  if (!title) return null
  const lane = LANES.has(item.lane as QueueItem["lane"]) ? (item.lane as QueueItem["lane"]) : "workshop"
  return {
    id: clip(item.id, 80) || crypto.randomUUID(),
    lane,
    title,
    when: clip(item.when, 60),
    detail: clip(item.detail, 200),
  }
}

function patchSavings(current: Savings, patch: Partial<Savings>): Savings {
  const next = { ...current }
  if (isMoney(patch.current)) next.current = patch.current
  if (isMoney(patch.goal) && patch.goal >= 1) next.goal = patch.goal
  const label = clip(patch.targetLabel, 40)
  if (label) next.targetLabel = label
  if (typeof patch.note === "string") next.note = clip(patch.note, 160)
  return next
}

function patchHealth(current: HealthState, patch: HealthPush): HealthState {
  const next: HealthState = {
    ...current,
    workout: current.workout.map((item) => ({ ...item, sets: Array.isArray(item.sets) ? [...item.sets] : [] })),
    sample: patch.sample === true,
  }
  const recovery = metric(patch.recovery, 0, 100)
  const sleepHours = metric(patch.sleepHours, 0, 24)
  const hrv = metric(patch.hrv, 0, 300)
  const restingHr = metric(patch.restingHr, 20, 220)
  const strain = metric(patch.strain, 0, 21)
  const steps = metric(patch.steps, 0, 200_000)
  const sleepPerformance = metric(patch.sleepPerformance, 0, 100)
  const respiratoryRate = metric(patch.respiratoryRate, 5, 40)
  if (recovery !== undefined) next.recovery = recovery
  if (sleepHours !== undefined) next.sleepHours = sleepHours
  if (hrv !== undefined) next.hrv = hrv
  if (restingHr !== undefined) next.restingHr = restingHr
  if (strain !== undefined) next.strain = strain
  if (steps !== undefined) next.steps = steps == null ? null : Math.round(steps)
  if (sleepPerformance !== undefined) next.sleepPerformance = sleepPerformance
  if (respiratoryRate !== undefined) next.respiratoryRate = respiratoryRate
  if (patch.sleepStages === null) next.sleepStages = null
  if (patch.sleepStages && typeof patch.sleepStages === "object") {
    const stage = (value: unknown) => (typeof value === "number" && value >= 0 && value <= 16 ? value : 0)
    next.sleepStages = {
      rem: stage(patch.sleepStages.rem),
      deep: stage(patch.sleepStages.deep),
      light: stage(patch.sleepStages.light),
      awake: stage(patch.sleepStages.awake),
    }
  }
  const quality = clip(patch.sleepQuality, 40)
  if (quality) next.sleepQuality = quality
  if (typeof patch.note === "string") next.note = clip(patch.note, 160)
  if (patch.workout) {
    next.workout = patch.workout.flatMap((item) => {
      const workout = asWorkout(item)
      return workout ? [workout] : []
    }).slice(0, 8)
  }
  return next
}

function asWorkout(item: {
  id?: string
  title?: string
  detail?: string
  done?: boolean
  muscle?: string
  reps?: string
  sets?: boolean[]
  setCount?: number
}): WorkoutItem | null {
  const title = clip(item.title, 80)
  if (!title) return null
  const count = typeof item.setCount === "number" && item.setCount >= 1 && item.setCount <= 8 ? Math.round(item.setCount) : 3
  const sets = Array.isArray(item.sets) ? item.sets.slice(0, 8).map(Boolean) : Array.from({ length: count }, () => Boolean(item.done))
  return normalizeWorkout({
    id: clip(item.id, 80) || crypto.randomUUID(),
    title,
    detail: clip(item.detail, 140),
    muscle: clip(item.muscle, 40),
    reps: clip(item.reps, 24),
    sets,
    done: Boolean(item.done),
  })
}

function metric(value: unknown, min: number, max: number): number | null | undefined {
  if (value === undefined) return undefined
  if (value === null) return null
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) return undefined
  return value
}

function isMoney(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100_000_000
}

function mergeNotes(
  current: CommandState["notes"],
  incoming: Array<{ id?: string; text?: string }>,
  replace: boolean,
  now: Date,
): CommandState["notes"] {
  const created = incoming.flatMap((item) => {
    const text = clip(item.text, 200)
    const id = clip(item.id, 80)
    if (!text && !id) return []
    return [{ id, text }]
  })
  if (replace) {
    return created.flatMap((item) => (item.text ? [{ id: item.id || crypto.randomUUID(), text: item.text, at: now.toISOString() }] : [])).slice(0, 20)
  }
  const notes = current.map((item) => ({ ...item }))
  for (const item of created) {
    const index = item.id ? notes.findIndex((note) => note.id === item.id) : -1
    if (index >= 0) {
      const existing = notes[index]
      if (!existing) continue
      if (item.text) notes[index] = { ...existing, text: item.text }
      continue
    }
    if (!item.text) continue
    notes.unshift({ id: item.id || crypto.randomUUID(), text: item.text, at: now.toISOString() })
  }
  return notes.slice(0, 20)
}

export function clip(value: unknown, max: number): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, max)
}

export function httpUrl(value: unknown): string | null {
  const text = clip(value, 300)
  if (!text) return null
  try {
    const url = new URL(text)
    if (url.protocol !== "https:" && url.protocol !== "http:") return null
    if (url.username || url.password) return null
    return url.toString()
  } catch {
    return null
  }
}

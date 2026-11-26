"use client"

import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PROGRAM_CHOICES, type ProgramSlug } from "@/lib/programs"
import { cn } from "@/lib/utils"

type Movement = {
  exerciseId: string
  name: string
  muscle: string
  equipment: string | null
  sets: number
  reps: string
  cue: string
  alternates: { id: string; name: string }[]
  instructions: string[]
}

type SetLog = { exerciseId: string; reps: string; weight: string; done: boolean }

type LogRow = { title: string; sets: SetLog[]; completed: boolean }

type Plan = {
  configured: boolean
  zone: "green" | "yellow" | "red"
  recovery: number | null
  zoneSource: string
  session: { title: string; rest: boolean }
  movements: Movement[]
  logs: LogRow[]
}

const LOCAL_KEY = "rj-cc-workout-logs"
const ZONE_TONE = { green: "#00E38C", yellow: "#FFE14A", red: "#FF4D4D" }

export function TrainingBoard({ recovery }: { recovery: number | null }) {
  const [program, setProgram] = useState<ProgramSlug>("full-body")
  const [plan, setPlan] = useState<Plan | null>(null)
  const [chosen, setChosen] = useState<Record<string, string>>({})
  const [drafts, setDrafts] = useState<Record<string, { weight: string; reps: string; done: boolean[] }>>({})

  useEffect(() => {
    let cancel = false
    const recoveryQuery = recovery == null ? "" : `&recovery=${Math.round(recovery)}`
    fetch(`/api/workouts?program=${program}${recoveryQuery}`, { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((body: Plan | null) => {
        if (cancel || !body?.movements) return
        const local = body.configured ? [] : readLocal(program)
        const logs = body.configured ? body.logs ?? [] : local
        setPlan({ ...body, logs })
        setDrafts(draftsFrom(body.movements, logs))
      })
      .catch(() => undefined)
    return () => {
      cancel = true
    }
  }, [program, recovery])

  function movementFor(seed: Movement): Movement {
    const pick = chosen[seed.exerciseId]
    if (!pick || pick === seed.exerciseId) return seed
    const alt = seed.alternates.find((item) => item.id === pick)
    if (!alt) return seed
    return { ...seed, exerciseId: alt.id, name: alt.name, alternates: [{ id: seed.exerciseId, name: seed.name }, ...seed.alternates.filter((item) => item.id !== alt.id)] }
  }

  function updateDraft(id: string, patch: Partial<{ weight: string; reps: string; done: boolean[] }>) {
    setDrafts((current) => {
      const previous = current[id] ?? { weight: "", reps: "", done: [] as boolean[] }
      return { ...current, [id]: { ...previous, ...patch } }
    })
  }

  async function persist(movement: Movement, draft = drafts[movement.exerciseId] ?? { weight: "", reps: movement.reps, done: Array.from({ length: movement.sets }, () => false) }) {
    const sets: SetLog[] = Array.from({ length: movement.sets }, (_, index) => ({
      exerciseId: movement.exerciseId,
      reps: draft.reps || movement.reps,
      weight: draft.weight,
      done: Boolean(draft.done[index]),
    }))
    if (!plan?.configured) {
      const stored = readLocal(program).filter((row) => row.title !== movement.name)
      stored.push({ title: movement.name, sets, completed: sets.every((set) => set.done) })
      writeLocal(program, stored)
      return
    }
    await fetch("/api/workouts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        program,
        title: movement.name,
        exerciseId: movement.exerciseId,
        zone: plan.zone,
        sets,
      }),
    })
  }

  return (
    <section className="glass-card rounded-[28px] bg-[#101012] p-5 sm:p-6" aria-label="Adaptive workout program">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">Adaptive workout program</p>
          <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.03em]" style={{ color: ZONE_TONE[plan?.zone ?? "green"] }}>
            {plan?.session.title ?? "Today's session"}
          </h2>
          <p className="mt-1 text-[15px] text-[#D4D4D8]">
            {plan?.session.rest ? "Optional and easy." : plan?.movements[0]?.cue ?? "Volume follows recovery."}
          </p>
        </div>
        <p className="text-[13px] text-[#A1A1AA]">{plan?.configured === false ? "On this browser for now" : plan?.zoneSource === "whoop" ? "Whoop zone" : "Desk zone"}</p>
      </div>
      <div role="radiogroup" aria-label="Program" className="mt-4 flex flex-wrap gap-2">
        {PROGRAM_CHOICES.map((item) => (
          <button
            key={item.slug}
            type="button"
            role="radio"
            aria-checked={program === item.slug}
            className={cn("h-11 rounded-full px-4 text-[14px]", program === item.slug ? "bg-[#F5F5F7] text-[#121214]" : "bg-white/8 text-[#F5F5F7]")}
            onClick={() => setProgram(item.slug)}
          >
            {item.name}
          </button>
        ))}
      </div>
      {plan?.session.rest ? <p className="mt-3 text-[15px] text-[#D4D4D8]">Rest day. The short list is optional.</p> : null}
      <ul className="mt-4 grid gap-3">
        {(plan?.movements ?? []).map((seed) => {
          const movement = movementFor(seed)
          const draft = drafts[movement.exerciseId] ?? drafts[seed.exerciseId] ?? { weight: "", reps: movement.reps, done: [] }
          return (
            <li key={seed.exerciseId} className="rounded-[22px] bg-white/4 p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[17px] font-semibold tracking-[-0.02em]">{movement.name}</h3>
                <p className="nums text-[15px]">
                  {movement.sets} × {movement.reps}
                </p>
              </div>
              <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                {movement.muscle}
                {movement.equipment ? ` · ${movement.equipment}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {Array.from({ length: movement.sets }, (_, index) => {
                  const done = Boolean(draft.done[index])
                  return (
                    <button
                      key={index}
                      type="button"
                      aria-pressed={done}
                      aria-label={`${movement.name} set ${index + 1}`}
                      className={cn("grid size-11 place-items-center rounded-full text-[15px] font-semibold", done ? "bg-[#F5F5F7] text-[#121214]" : "bg-white/8 ring-1 ring-white/15")}
                      onClick={() => {
                        const doneNext = draft.done.slice()
                        while (doneNext.length < movement.sets) doneNext.push(false)
                        doneNext[index] = !done
                        const next = { weight: draft.weight, reps: draft.reps, done: doneNext }
                        setDrafts((current) => ({ ...current, [movement.exerciseId]: next }))
                        void persist(movement, next)
                      }}
                    >
                      {index + 1}
                    </button>
                  )
                })}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <Input
                  value={draft.weight}
                  aria-label={`${movement.name} weight`}
                  placeholder="Weight"
                  className="h-11 border-0 bg-white/6"
                  onChange={(event) => updateDraft(movement.exerciseId, { weight: event.target.value, reps: draft.reps, done: draft.done })}
                  onBlur={() => void persist(movement)}
                />
                <Input
                  value={draft.reps}
                  aria-label={`${movement.name} reps`}
                  placeholder="Reps"
                  className="h-11 border-0 bg-white/6"
                  onChange={(event) => updateDraft(movement.exerciseId, { reps: event.target.value, weight: draft.weight, done: draft.done })}
                  onBlur={() => void persist(movement)}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-full"
                  disabled={movement.alternates.length === 0}
                  onClick={() => {
                    const order = [seed.exerciseId, ...seed.alternates.map((item) => item.id)]
                    const index = Math.max(0, order.indexOf(movement.exerciseId))
                    const next = order[(index + 1) % order.length]
                    setChosen((current) => ({ ...current, [seed.exerciseId]: next }))
                  }}
                >
                  Swap exercise
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
      <p className="mt-4 text-[12px] text-[#A1A1AA]">Movements from {`yuhonas/free-exercise-db`} · Unlicense.</p>
    </section>
  )
}

function draftsFrom(movements: Movement[], logs: LogRow[]) {
  const drafts: Record<string, { weight: string; reps: string; done: boolean[] }> = {}
  for (const movement of movements) {
    const log = logs.find((row) => row.sets?.some((set) => set.exerciseId === movement.exerciseId) || row.title === movement.name)
    const first = log?.sets?.[0]
    drafts[movement.exerciseId] = {
      weight: first?.weight || "",
      reps: first?.reps || movement.reps,
      done: Array.from({ length: movement.sets }, (_, index) => Boolean(log?.sets?.[index]?.done)),
    }
  }
  return drafts
}

function readLocal(program: string): LogRow[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}") as Record<string, LogRow[]>
    return Array.isArray(parsed[program]) ? parsed[program] : []
  } catch {
    return []
  }
}

function writeLocal(program: string, rows: LogRow[]) {
  let parsed: Record<string, LogRow[]> = {}
  try {
    const stored = JSON.parse(localStorage.getItem(LOCAL_KEY) || "{}") as Record<string, LogRow[]>
    if (stored && typeof stored === "object") parsed = stored
  } catch {
    parsed = {}
  }
  parsed[program] = rows
  localStorage.setItem(LOCAL_KEY, JSON.stringify(parsed))
}

import "server-only"

import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import path from "node:path"

import { healthOf } from "@/lib/health"
import { applyAction, applyBriefing, type BriefingPush } from "@/lib/mutate"
import { SEED_STATE } from "@/lib/seed"
import type { CommandState } from "@/lib/types"

/**
 * Storage seam. `FileStateStore` is the local adapter.
 * Replace `getStore()` with a Supabase implementation that reads and writes
 * one jsonb row. Keep this module server-only. See README.
 */
export interface CommandStore {
  read(): Promise<CommandState>
  update(mutator: (state: CommandState) => CommandState): Promise<CommandState>
  applyBriefing(push: BriefingPush): Promise<{ ok: true; state: CommandState } | { ok: false; error: string }>
  applyAction(body: unknown): Promise<{ ok: true; state: CommandState } | { ok: false; error: string }>
}

const dataFile = path.join(process.cwd(), "data", "command-center.json")

class FileStateStore implements CommandStore {
  async read(): Promise<CommandState> {
    return withLock(() => readUnlocked())
  }

  async update(mutator: (state: CommandState) => CommandState): Promise<CommandState> {
    return withLock(async () => {
      const current = await readUnlocked()
      const next = mutator(current)
      await writeUnlocked(next)
      return next
    })
  }

  async applyBriefing(push: BriefingPush) {
    return withLock(async () => {
      const current = await readUnlocked()
      const result = applyBriefing(current, push)
      if (!result.ok) return result
      await writeUnlocked(result.state)
      return result
    })
  }

  async applyAction(body: unknown) {
    return withLock(async () => {
      const current = await readUnlocked()
      const result = applyAction(body)
      if (!result.ok) return result
      const next = result.apply(current)
      await writeUnlocked(next)
      return { ok: true as const, state: next }
    })
  }
}

let singleton: CommandStore | null = null

export function getStore(): CommandStore {
  singleton ??= new FileStateStore()
  return singleton
}

let queue: Promise<unknown> = Promise.resolve()

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn)
  queue = run.then(
    () => undefined,
    () => undefined,
  )
  return run
}

async function readUnlocked(): Promise<CommandState> {
  try {
    const raw = await readFile(dataFile, "utf8")
    const parsed = JSON.parse(raw) as unknown
    if (!isState(parsed)) throw new Error("invalid state")
    const next = withHealth(parsed)
    if (!parsed.health) await writeUnlocked(next)
    return next
  } catch (error) {
    const missing = isNodeError(error) && error.code === "ENOENT"
    if (!missing) {
      await rename(dataFile, `${dataFile}.corrupt`).catch(() => undefined)
    }
    const seed = structuredClone(SEED_STATE)
    await writeUnlocked(seed)
    return seed
  }
}

async function writeUnlocked(state: CommandState): Promise<void> {
  await mkdir(path.dirname(dataFile), { recursive: true })
  const tmp = `${dataFile}.tmp`
  await writeFile(tmp, JSON.stringify(state, null, 2), "utf8")
  await rename(tmp, dataFile)
}

function isState(value: unknown): value is CommandState {
  if (!value || typeof value !== "object") return false
  const state = value as Partial<CommandState>
  return (
    typeof state.revision === "number" &&
    typeof state.headline === "string" &&
    Array.isArray(state.priorities) &&
    Array.isArray(state.schedule) &&
    Array.isArray(state.activations) &&
    Array.isArray(state.queue) &&
    Array.isArray(state.feed) &&
    Array.isArray(state.notes) &&
    Array.isArray(state.pinnedGames) &&
    typeof state.savings?.goal === "number" &&
    typeof state.savings?.current === "number"
  )
}

function withHealth(state: CommandState): CommandState {
  const health = healthOf(state.health)
  if (health === state.health) return state
  return { ...state, health }
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === "object" && error !== null && "code" in error
}

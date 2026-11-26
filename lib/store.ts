import "server-only"

import { mkdir, readFile, rename, writeFile } from "node:fs/promises"
import os from "node:os"
import path from "node:path"

import { healthOf } from "@/lib/health"
import { applyAction, applyBriefing, type BriefingPush } from "@/lib/mutate"
import { SEED_STATE } from "@/lib/seed"
import { getSupabaseAdmin, logCommandError } from "@/lib/supabase"
import type { CommandState } from "@/lib/types"

/**
 * Board storage. Supabase `command_center.mini_app_state` is the production row.
 * A local JSON file is only a fallback, and it lives in the OS temp directory.
 * Vercel skips disk entirely. Nothing here may throw: a read-only filesystem
 * returns the in-memory board instead of failing the page.
 */
export interface CommandStore {
  read(): Promise<CommandState>
  update(mutator: (state: CommandState) => CommandState): Promise<CommandState>
  applyBriefing(push: BriefingPush): Promise<{ ok: true; state: CommandState } | { ok: false; error: string }>
  applyAction(body: unknown): Promise<{ ok: true; state: CommandState } | { ok: false; error: string }>
}

const BOARD_SLUG = "command_center"
const BOARD_KEY = "board"
const dataDir = path.join(os.tmpdir(), "rjlab-data")
const dataFile = path.join(dataDir, "command-center.json")
const legacyFile = path.join(process.cwd(), "data", "command-center.json")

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
let memory: CommandState | null = null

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

function diskEnabled(): boolean {
  return !process.env.VERCEL
}

async function readUnlocked(): Promise<CommandState> {
  try {
    const remote = await readRemote()
    if (remote) return remember(remote)
    const disk = await readDisk()
    if (disk) return remember(disk)
    if (memory) return structuredClone(memory)
    const fresh = structuredClone(SEED_STATE)
    await writeUnlocked(fresh)
    return remember(fresh)
  } catch (error) {
    logCommandError(error)
    return memory ? structuredClone(memory) : remember(structuredClone(SEED_STATE))
  }
}

async function writeUnlocked(state: CommandState): Promise<void> {
  memory = structuredClone(state)
  try {
    if (await writeRemote(state)) return
    await writeDisk(state)
  } catch (error) {
    logCommandError(error)
  }
}

function remember(state: CommandState): CommandState {
  memory = state
  return state
}

async function readRemote(): Promise<CommandState | null> {
  const db = getSupabaseAdmin()
  if (!db) return null
  try {
    const { data, error } = await db
      .from("mini_app_state")
      .select("value")
      .eq("app_slug", BOARD_SLUG)
      .eq("state_key", BOARD_KEY)
      .maybeSingle()
    if (error) {
      logCommandError(error.message)
      return null
    }
    return stateFrom(data?.value)
  } catch (error) {
    logCommandError(error)
    return null
  }
}

async function writeRemote(state: CommandState): Promise<boolean> {
  const db = getSupabaseAdmin()
  if (!db) return false
  try {
    const { error } = await db.from("mini_app_state").upsert(
      {
        app_slug: BOARD_SLUG,
        state_key: BOARD_KEY,
        value: state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "app_slug,state_key" },
    )
    if (error) {
      logCommandError(error.message)
      return false
    }
    return true
  } catch (error) {
    logCommandError(error)
    return false
  }
}

async function readDisk(): Promise<CommandState | null> {
  if (!diskEnabled()) return null
  return (await readJsonFile(dataFile)) ?? (await readJsonFile(legacyFile))
}

async function readJsonFile(file: string): Promise<CommandState | null> {
  try {
    const raw = await readFile(file, "utf8")
    const parsed = JSON.parse(raw) as unknown
    const state = stateFrom(parsed)
    if (!state) {
      await rename(file, `${file}.corrupt`).catch(() => undefined)
      return null
    }
    return state
  } catch (error) {
    if (!(isNodeError(error) && (error.code === "ENOENT" || error.code === "ENOTDIR" || error.code === "EACCES" || error.code === "EROFS"))) {
      logCommandError(error)
    }
    return null
  }
}

async function writeDisk(state: CommandState): Promise<void> {
  if (!diskEnabled()) return
  try {
    await mkdir(dataDir, { recursive: true })
    const tmp = `${dataFile}.${process.pid}.tmp`
    await writeFile(tmp, JSON.stringify(state, null, 2), "utf8")
    await rename(tmp, dataFile)
  } catch (error) {
    logCommandError(error)
  }
}

function stateFrom(value: unknown): CommandState | null {
  if (!isState(value)) return null
  const health = healthOf(value.health)
  if (health === value.health) return value
  return { ...value, health }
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

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return typeof error === "object" && error !== null && "code" in error
}

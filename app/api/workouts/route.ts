import { NextResponse } from "next/server"

import { etDay, etWeekday } from "@/lib/et"
import { EXERCISES } from "@/lib/exercises"
import { clipText, privateJson } from "@/lib/http"
import { isProgramSlug, resolveSession, type ProgramSlug } from "@/lib/programs"
import { readRequestSession } from "@/lib/session"
import { getSupabaseAdmin, logCommandError, supabaseConfigured } from "@/lib/supabase"
import { readLatestWhoopDaily } from "@/lib/whoop"

export async function GET(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const url = new URL(request.url)
  const requested = url.searchParams.get("program") || "full-body"
  const program: ProgramSlug = isProgramSlug(requested) ? requested : "full-body"
  const fallback = numberIn(url.searchParams.get("recovery"), 0, 100)
  const whoop = supabaseConfigured() ? await readLatestWhoopDaily().catch(() => null) : null
  const recovery = whoop?.recovery_score ?? fallback
  const sessionPlan = resolveSession(program, etWeekday(), recovery)
  const db = getSupabaseAdmin()
  if (db) {
    try {
      const seeded = await db.from("exercises").upsert(EXERCISES, { onConflict: "id" })
      if (seeded.error) logCommandError(seeded.error.message)
    } catch (error) {
      logCommandError(error)
    }
  }
  const logs = db ? await logsFor(program) : []
  return NextResponse.json(
    {
      ok: true,
      configured: Boolean(db),
      day: etDay(),
      program,
      zone: sessionPlan.zone,
      zoneSource: whoop?.recovery_score != null ? "whoop" : "desk",
      recovery,
      session: { key: sessionPlan.day.key, title: sessionPlan.day.title, rest: sessionPlan.day.rest },
      movements: sessionPlan.movements,
      logs,
    },
    { headers: privateJson },
  )
}

export async function POST(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const body = await readJson(request)
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers: privateJson })
  const program = typeof body.program === "string" && isProgramSlug(body.program) ? body.program : null
  const title = clipText(body.title, 120)
  const exerciseId = clipText(body.exerciseId, 80)
  if (!program || !title || !exerciseId) return NextResponse.json({ error: "Missing session" }, { status: 400, headers: privateJson })
  const sets = sanitizeSets(body.sets, exerciseId)
  const completed = sets.length > 0 && sets.every((set) => set.done)
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, completed }, { headers: privateJson })
  const day = etDay()
  const zone = typeof body.zone === "string" ? body.zone.slice(0, 16) : null
  try {
    const existing = await db
      .from("workout_logs")
      .select("id")
      .eq("day", day)
      .eq("program_slug", program)
      .eq("title", title)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    const row = {
      day,
      program_slug: program,
      recovery_zone: zone,
      title,
      sets,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    }
    const write = existing.data?.id
      ? await db.from("workout_logs").update(row).eq("id", existing.data.id).select("id, completed").maybeSingle()
      : await db.from("workout_logs").insert(row).select("id, completed").maybeSingle()
    if (write.error) {
      logCommandError(write.error.message)
      return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, log: write.data }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
  }
}

async function logsFor(program: ProgramSlug) {
  const db = getSupabaseAdmin()
  if (!db) return []
  try {
    const { data, error } = await db
      .from("workout_logs")
      .select("id, day, program_slug, recovery_zone, title, sets, completed, completed_at")
      .eq("day", etDay())
      .eq("program_slug", program)
    if (error) {
      logCommandError(error.message)
      return []
    }
    return data ?? []
  } catch (error) {
    logCommandError(error)
    return []
  }
}

function sanitizeSets(value: unknown, exerciseId: string): { exerciseId: string; reps: string; weight: string; done: boolean }[] {
  if (!Array.isArray(value)) return []
  return value.slice(0, 8).map((item) => {
    const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {}
    return {
      exerciseId,
      reps: clipText(row.reps, 16),
      weight: clipText(row.weight, 16),
      done: Boolean(row.done),
    }
  })
}

function numberIn(value: string | null, min: number, max: number): number | null {
  if (!value) return null
  const number = Number(value)
  if (!Number.isFinite(number) || number < min || number > max) return null
  return number
}

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = (await request.json()) as unknown
    if (!body || typeof body !== "object" || Array.isArray(body)) return null
    return body as Record<string, unknown>
  } catch {
    return null
  }
}

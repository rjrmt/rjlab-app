import { NextResponse } from "next/server"

import { etDay } from "@/lib/et"
import { privateJson } from "@/lib/http"
import type { BriefingPush } from "@/lib/mutate"
import { readRequestSession } from "@/lib/session"
import { getStore } from "@/lib/store"
import { getSupabaseAdmin, logCommandError, supabaseConfigured } from "@/lib/supabase"
import { authorizedWebhook, webhookSecret } from "@/lib/webhook-auth"

export async function GET() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  if (!supabaseConfigured()) {
    return NextResponse.json({ ok: true, configured: false, briefing: null }, { headers: privateJson })
  }
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, briefing: null }, { headers: privateJson })
  try {
    const { data, error } = await db
      .from("briefings")
      .select("id, day, payload, source, updated_at")
      .order("day", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: true, configured: true, briefing: null, saved: false }, { headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, briefing: data }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: true, configured: true, briefing: null, saved: false }, { headers: privateJson })
  }
}

export async function POST(request: Request) {
  if (!webhookSecret()) {
    return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 })
  }
  if (!authorizedWebhook(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: BriefingPush
  try {
    body = (await request.json()) as BriefingPush
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const result = await getStore().applyBriefing(body)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 })
  }

  let saved: "skipped" | "saved" | "error" = "skipped"
  const db = getSupabaseAdmin()
  if (db) {
    const incomingSource = typeof body.source === "string" ? body.source.trim().slice(0, 40) : ""
    try {
      const day = etDay()
      const existing = await db.from("briefings").select("payload, source").eq("day", day).maybeSingle()
      if (existing.error) logCommandError(existing.error.message)
      const payload = existing.error ? body : mergeBriefingPayload(existing.data?.payload, body)
      const previousSource = typeof existing.data?.source === "string" ? existing.data.source : null
      const { error } = await db.from("briefings").upsert(
        {
          day,
          payload,
          source: incomingSource || previousSource,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "day" },
      )
      if (error) logCommandError(error.message)
      saved = error ? "error" : "saved"
    } catch (error) {
      logCommandError(error)
      saved = "error"
    }
  }

  return NextResponse.json({
    ok: true,
    revision: result.state.revision,
    updatedAt: result.state.updatedAt,
    example: result.state.example,
    saved,
  })
}

function mergeBriefingPayload(previous: unknown, incoming: BriefingPush): Record<string, unknown> {
  const prior = previous && typeof previous === "object" && !Array.isArray(previous) ? { ...(previous as Record<string, unknown>) } : {}
  const next: Record<string, unknown> = { ...prior }
  for (const [key, value] of Object.entries(incoming)) {
    if (value === undefined) continue
    const current = next[key]
    if (isPlain(value) && isPlain(current)) {
      next[key] = { ...current, ...value }
    } else {
      next[key] = value
    }
  }
  return next
}

function isPlain(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

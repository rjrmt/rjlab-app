import { NextResponse } from "next/server"

import { clipText, privateJson } from "@/lib/http"
import { readRequestSession } from "@/lib/session"
import { getSupabaseAdmin, logCommandError, supabaseConfigured } from "@/lib/supabase"

type RouteContext = { params: Promise<{ slug: string }> }

function slugOk(value: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,39}$/.test(value)
}

function keyOk(value: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,79}$/.test(value)
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const { slug } = await context.params
  if (!slugOk(slug)) return NextResponse.json({ error: "Unknown mini-app" }, { status: 400, headers: privateJson })
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, configured: false, slug, states: [] }, { headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, slug, states: [] }, { headers: privateJson })
  try {
    const { data, error } = await db
      .from("mini_app_state")
      .select("state_key, value, updated_at")
      .eq("app_slug", slug)
      .order("state_key")
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: true, configured: true, slug, states: [] }, { headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, slug, states: data ?? [] }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: true, configured: true, slug, states: [] }, { headers: privateJson })
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const { slug } = await context.params
  if (!slugOk(slug)) return NextResponse.json({ error: "Unknown mini-app" }, { status: 400, headers: privateJson })
  const body = await readJson(request)
  const stateKey = clipText(body?.stateKey, 80)
  if (!body || !keyOk(stateKey) || !("value" in body)) {
    return NextResponse.json({ error: "State needs a key and a value" }, { status: 400, headers: privateJson })
  }
  const encoded = JSON.stringify(body.value)
  if (encoded.length > 32_000) return NextResponse.json({ error: "State is too large" }, { status: 400, headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, slug, stateKey }, { headers: privateJson })
  try {
    const { error } = await db.from("mini_app_state").upsert(
      {
        app_slug: slug,
        state_key: stateKey,
        value: body.value,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "app_slug,state_key" },
    )
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, slug, stateKey }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
  }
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

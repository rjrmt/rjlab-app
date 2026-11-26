import { NextResponse } from "next/server"

import { clipText, isUuid, privateJson } from "@/lib/http"
import { readRequestSession } from "@/lib/session"
import { getSupabaseAdmin, logCommandError, supabaseConfigured } from "@/lib/supabase"

const CATEGORIES = new Set(["inbox", "task", "idea", "note"])

function categoryOf(value: unknown): string {
  return typeof value === "string" && CATEGORIES.has(value) ? value : "inbox"
}

export async function GET() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, configured: false, captures: [] }, { headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, captures: [] }, { headers: privateJson })
  try {
    const { data, error } = await db
      .from("quick_captures")
      .select("id, content, category, done, created_at")
      .order("created_at", { ascending: false })
      .limit(40)
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: true, configured: true, captures: [], saved: false }, { headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, captures: data ?? [] }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: true, configured: true, captures: [], saved: false }, { headers: privateJson })
  }
}

export async function POST(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const body = await readJson(request)
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers: privateJson })
  const content = clipText(body.content, 280)
  if (!content) return NextResponse.json({ error: "Write a line first" }, { status: 400, headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, capture: null }, { headers: privateJson })
  try {
    const { data, error } = await db
      .from("quick_captures")
      .insert({ content, category: categoryOf(body.category) })
      .select("id, content, category, done, created_at")
      .single()
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: false, configured: true, error: "Capture did not save" }, { status: 200, headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, capture: data }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: false, configured: true, error: "Capture did not save" }, { status: 200, headers: privateJson })
  }
}

export async function PATCH(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const body = await readJson(request)
  const id = typeof body?.id === "string" ? body.id : ""
  if (!body || !isUuid(id)) return NextResponse.json({ error: "Missing capture" }, { status: 400, headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false }, { headers: privateJson })
  const patch: { done?: boolean; content?: string; category?: string } = {}
  if (typeof body.done === "boolean") patch.done = body.done
  const content = clipText(body.content, 280)
  if (content) patch.content = content
  if (typeof body.category === "string" && CATEGORIES.has(body.category)) patch.category = body.category
  if (Object.keys(patch).length === 0) return NextResponse.json({ error: "Nothing to update" }, { status: 400, headers: privateJson })
  try {
    const { data, error } = await db.from("quick_captures").update(patch).eq("id", id).select("id, content, category, done, created_at").maybeSingle()
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, capture: data }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
  }
}

export async function DELETE(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const id = new URL(request.url).searchParams.get("id") || ""
  if (!isUuid(id)) return NextResponse.json({ error: "Missing capture" }, { status: 400, headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false }, { headers: privateJson })
  try {
    const { error } = await db.from("quick_captures").delete().eq("id", id)
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true }, { headers: privateJson })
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

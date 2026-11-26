import { NextResponse } from "next/server"

import { clipText, privateJson } from "@/lib/http"
import { readRequestSession } from "@/lib/session"
import { getSupabaseAdmin, logCommandError, supabaseConfigured } from "@/lib/supabase"

const SECTIONS = new Set(["local", "us", "world"])

export async function GET() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  if (!supabaseConfigured()) return NextResponse.json({ ok: true, configured: false, stories: [] }, { headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false, stories: [] }, { headers: privateJson })
  try {
    const { data, error } = await db
      .from("newspaper_saved")
      .select("id, url, title, source, section, excerpt, image_url, published_at, saved_at")
      .order("saved_at", { ascending: false })
      .limit(60)
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: true, configured: true, stories: [], saved: false }, { headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, stories: data ?? [] }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: true, configured: true, stories: [], saved: false }, { headers: privateJson })
  }
}

export async function POST(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const body = await readJson(request)
  if (!body) return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers: privateJson })
  const url = httpUrl(body.url)
  const title = clipText(body.title, 220)
  if (!url || !title) return NextResponse.json({ error: "Story needs a title and link" }, { status: 400, headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false }, { headers: privateJson })
  const section = typeof body.section === "string" && SECTIONS.has(body.section) ? body.section : null
  const published = typeof body.publishedAt === "string" && !Number.isNaN(Date.parse(body.publishedAt)) ? new Date(body.publishedAt).toISOString() : null
  try {
    const { data, error } = await db
      .from("newspaper_saved")
      .upsert(
      {
        url,
        title,
        source: clipText(body.source, 80) || null,
        section,
        excerpt: clipText(body.excerpt, 400) || null,
        image_url: httpUrl(body.image) || (typeof body.image === "string" && body.image.startsWith("/") ? body.image.slice(0, 300) : null),
        published_at: published,
        saved_at: new Date().toISOString(),
      },
      { onConflict: "url" },
    )
    .select("id, url, title, source, section, excerpt, image_url, published_at, saved_at")
    .single()
    if (error) {
      logCommandError(error.message)
      return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
    }
    return NextResponse.json({ ok: true, configured: true, story: data }, { headers: privateJson })
  } catch (error) {
    logCommandError(error)
    return NextResponse.json({ ok: false, configured: true }, { status: 200, headers: privateJson })
  }
}

export async function DELETE(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const url = httpUrl(new URL(request.url).searchParams.get("url"))
  if (!url) return NextResponse.json({ error: "Missing story" }, { status: 400, headers: privateJson })
  const db = getSupabaseAdmin()
  if (!db) return NextResponse.json({ ok: true, configured: false }, { headers: privateJson })
  try {
    const { error } = await db.from("newspaper_saved").delete().eq("url", url)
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

function httpUrl(value: unknown): string | null {
  const text = clipText(value, 500)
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

async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = (await request.json()) as unknown
    if (!body || typeof body !== "object" || Array.isArray(body)) return null
    return body as Record<string, unknown>
  } catch {
    return null
  }
}

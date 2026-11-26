import { NextResponse } from "next/server"

import { getCommandAuth, pinConfigured } from "@/lib/auth"
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE_SECONDS } from "@/lib/session-token"

const fails = new Map<string, { count: number; until: number }>()

export async function POST(request: Request) {
  if (!pinConfigured() || !createSessionToken()) {
    return NextResponse.json({ error: "Sign-in is not configured" }, { status: 503 })
  }

  const key = clientKey(request)
  const locked = fails.get(key)
  if (locked && locked.until > Date.now()) {
    return NextResponse.json({ error: "Too many attempts. Wait a moment." }, { status: 429 })
  }

  const started = Date.now()
  let pin = ""
  try {
    const body = (await request.json()) as { pin?: unknown }
    pin = typeof body.pin === "string" ? body.pin : ""
  } catch {
    pin = ""
  }

  const ok = await getCommandAuth().verifyPin(pin)
  await hold(started)

  if (!ok) {
    const current = fails.get(key)
    const expired = !current || (current.until > 0 && current.until <= Date.now())
    const count = (expired ? 0 : current.count) + 1
    fails.set(key, { count, until: count >= 8 ? Date.now() + 20_000 : 0 })
    return NextResponse.json({ error: "That PIN does not match." }, { status: 401 })
  }

  fails.delete(key)
  const token = createSessionToken()
  if (!token) {
    return NextResponse.json({ error: "Sign-in is not configured" }, { status: 503 })
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set({
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(request),
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
  return response
}

function cookieSecure(request: Request): boolean {
  const forced = process.env.COMMAND_CENTER_COOKIE_SECURE
  if (forced === "true") return true
  if (forced === "false") return false
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
  return proto === "https"
}

function clientKey(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local"
}

async function hold(started: number) {
  const wait = 320 - (Date.now() - started)
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
}

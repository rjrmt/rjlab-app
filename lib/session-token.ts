import { createHmac, timingSafeEqual } from "node:crypto"

export const SESSION_COOKIE = "rj_cc_session"
export const MODE_COOKIE = "rj_cc_mode"
export const PRIVACY_COOKIE = "rj_cc_privacy"

const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

const DEV_SESSION_SECRET = "dev-only-session-secret-change-me"

export type SessionPayload = {
  sub: "rj"
  exp: number
}

export function sessionSecret(): string | null {
  const env = process.env.COMMAND_CENTER_SESSION_SECRET?.trim()
  if (env && env.length >= 16) return env
  if (process.env.NODE_ENV !== "production") return DEV_SESSION_SECRET
  return null
}

export function createSessionToken(now = Date.now()): string | null {
  const secret = sessionSecret()
  if (!secret) return null
  const payload: SessionPayload = { sub: "rj", exp: now + MAX_AGE_MS }
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url")
  const sig = createHmac("sha256", secret).update(body).digest("base64url")
  return `${body}.${sig}`
}

export function readSessionToken(
  token: string | undefined | null,
  now = Date.now(),
): SessionPayload | null {
  const secret = sessionSecret()
  if (!secret || !token) return null
  const dot = token.indexOf(".")
  if (dot <= 0 || dot !== token.lastIndexOf(".")) return null
  const body = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = createHmac("sha256", secret).update(body).digest("base64url")
  const left = Buffer.from(sig)
  const right = Buffer.from(expected)
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Partial<SessionPayload>
    if (parsed.sub !== "rj" || typeof parsed.exp !== "number" || !Number.isFinite(parsed.exp)) {
      return null
    }
    if (parsed.exp < now) return null
    return { sub: "rj", exp: parsed.exp }
  } catch {
    return null
  }
}

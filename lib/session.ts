import "server-only"

import { cache } from "react"
import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"

import { readSessionToken, SESSION_COOKIE, type SessionPayload } from "@/lib/session-token"

export const verifySession = cache(async (): Promise<SessionPayload> => {
  const session = await readRequestSession()
  if (!session) {
    const path = (await headers()).get("x-rj-path") ?? ""
    const next = path === "/portal" || path.startsWith("/portal/") ? path : "/portal"
    redirect(`/login?next=${encodeURIComponent(next)}`)
  }
  return session
})

export async function readRequestSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return readSessionToken(token)
}

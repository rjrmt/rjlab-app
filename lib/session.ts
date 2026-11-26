import "server-only"

import { cache } from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { readSessionToken, SESSION_COOKIE, type SessionPayload } from "@/lib/session-token"

export const verifySession = cache(async (): Promise<SessionPayload> => {
  const session = await readRequestSession()
  if (!session) redirect("/login")
  return session
})

export async function readRequestSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  return readSessionToken(token)
}

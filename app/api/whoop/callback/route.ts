import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { cookieSecure } from "@/lib/http"
import { safeEqual } from "@/lib/safe-equal"
import { readRequestSession } from "@/lib/session"
import { exchangeWhoopCode, saveWhoopAccount, syncLatestWhoop, WHOOP_STATE_COOKIE, whoopRedirectUri } from "@/lib/whoop"

export async function GET(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.redirect(new URL("/login?next=/portal/health", request.url))
  const url = new URL(request.url)
  const state = url.searchParams.get("state") || ""
  const code = url.searchParams.get("code") || ""
  const stored = (await cookies()).get(WHOOP_STATE_COOKIE)?.value || ""
  const response = (reason: string) => {
    const next = NextResponse.redirect(new URL(`/portal/health?whoop=${reason}`, request.url))
    next.cookies.set({ name: WHOOP_STATE_COOKIE, value: "", path: "/", maxAge: 0, httpOnly: true, sameSite: "lax", secure: cookieSecure(request) })
    return next
  }
  if (!code || !state || !stored || state.length !== stored.length || !safeEqual(state, stored)) return response("error")
  const tokens = await exchangeWhoopCode(code, whoopRedirectUri(request))
  if (!tokens?.access_token || !tokens.refresh_token) return response("error")
  const saved = await saveWhoopAccount(tokens)
  if (!saved) return response("error")
  await syncLatestWhoop().catch(() => null)
  return response("connected")
}

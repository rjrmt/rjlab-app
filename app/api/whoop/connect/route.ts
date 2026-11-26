import { NextResponse } from "next/server"

import { cookieSecure, privateJson } from "@/lib/http"
import { readRequestSession } from "@/lib/session"
import { makeWhoopState, WHOOP_STATE_COOKIE, whoopAuthorizeUrl, whoopClientId, whoopRedirectUri } from "@/lib/whoop"

const SETUP = "Add WHOOP_CLIENT_ID and WHOOP_CLIENT_SECRET before connecting Whoop."

export async function GET(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const format = new URL(request.url).searchParams.get("format")
  if (!whoopClientId()) {
    if (format === "json") {
      return NextResponse.json({ ok: true, configured: false, message: SETUP }, { headers: privateJson })
    }
    return NextResponse.redirect(new URL("/portal/health?whoop=setup", request.url))
  }
  const state = makeWhoopState()
  const target = whoopAuthorizeUrl(state, whoopRedirectUri(request))
  if (!target) return NextResponse.redirect(new URL("/portal/health?whoop=setup", request.url))
  const response = NextResponse.redirect(target)
  response.cookies.set({
    name: WHOOP_STATE_COOKIE,
    value: state,
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(request),
    path: "/",
    maxAge: 1800,
  })
  return response
}

import { NextResponse, type NextRequest } from "next/server"

import { readSessionToken, SESSION_COOKIE } from "@/lib/session-token"

/**
 * Next.js 16 network boundary (the successor to middleware.ts).
 * This is an optimistic cookie check. Portal pages and /api/state verify
 * the same signed cookie again before reading private state.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  const token = request.cookies.get(SESSION_COOKIE)?.value
  const authed = Boolean(readSessionToken(token))

  if (
    path === "/api/state" ||
    path.startsWith("/api/state/") ||
    path === "/api/news" ||
    path.startsWith("/api/news/")
  ) {
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return NextResponse.next()
  }

  if (path === "/portal" || path.startsWith("/portal/")) {
    if (!authed) {
      const url = request.nextUrl.clone()
      url.pathname = "/login"
      url.search = ""
      url.searchParams.set("next", path)
      return NextResponse.redirect(url)
    }
  }

  if (path === "/login" && authed) {
    return NextResponse.redirect(new URL("/portal", request.url))
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-rj-path", path)
  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ["/portal", "/portal/:path*", "/login", "/api/state", "/api/state/:path*", "/api/news", "/api/news/:path*"],
}

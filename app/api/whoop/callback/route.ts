import { cookies } from "next/headers"
import { NextResponse } from "next/server"

import { cookieSecure } from "@/lib/http"
import { safeEqual } from "@/lib/safe-equal"
import {
  exchangeWhoopCode,
  makeWhoopState,
  saveWhoopAccount,
  syncLatestWhoop,
  WHOOP_STATE_COOKIE,
  whoopAuthorizeScopes,
  whoopAuthorizeUrl,
  whoopRedirectUri,
} from "@/lib/whoop"

const REASONS = new Set(["state_mismatch", "missing_code", "token_exchange_failed", "save_failed", "invalid_scope", "access_denied"])
const SCOPE_RETRY_COOKIE = "rj_whoop_scope_retry"

export async function GET(request: Request) {
  const url = new URL(request.url)
  const state = url.searchParams.get("state") || ""
  const code = url.searchParams.get("code") || ""
  const oauthError = (url.searchParams.get("error") || "").replace(/[^a-z0-9_]/gi, "").slice(0, 40).toLowerCase()
  const oauthDescription = (url.searchParams.get("error_description") || "").replace(/[\r\n]/g, " ").slice(0, 180)
  const jar = await cookies()
  const stored = jar.get(WHOOP_STATE_COOKIE)?.value || ""
  const retried = jar.get(SCOPE_RETRY_COOKIE)?.value === "1"
  const redirectUri = whoopRedirectUri(request)
  const stateOk = Boolean(state && stored && state.length === stored.length && safeEqual(state, stored))

  const finish = (whoop: "connected" | "error", reason?: string, refreshMissing = false) => {
    const next = new URL("/portal/health", request.url)
    next.searchParams.set("whoop", whoop)
    if (reason && REASONS.has(reason)) next.searchParams.set("reason", reason)
    if (refreshMissing) next.searchParams.set("refresh", "missing")
    const response = NextResponse.redirect(next)
    response.cookies.set({
      name: WHOOP_STATE_COOKIE,
      value: "",
      path: "/",
      maxAge: 0,
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(request),
    })
    response.cookies.set({
      name: SCOPE_RETRY_COOKIE,
      value: "",
      path: "/",
      maxAge: 0,
      httpOnly: true,
      sameSite: "lax",
      secure: cookieSecure(request),
    })
    return response
  }

  if (!stateOk) {
    console.error("whoop callback", "state_mismatch")
    return finish("error", "state_mismatch")
  }

  if (oauthError) {
    console.error("whoop callback", oauthError, oauthDescription)
    if (oauthError === "invalid_scope" && !retried && whoopAuthorizeScopes().includes("offline")) {
      const retry = makeWhoopState()
      const target = whoopAuthorizeUrl(retry, redirectUri, false)
      if (target) {
        const response = NextResponse.redirect(target)
        response.cookies.set({
          name: WHOOP_STATE_COOKIE,
          value: retry,
          httpOnly: true,
          sameSite: "lax",
          secure: cookieSecure(request),
          path: "/",
          maxAge: 1800,
        })
        response.cookies.set({
          name: SCOPE_RETRY_COOKIE,
          value: "1",
          httpOnly: true,
          sameSite: "lax",
          secure: cookieSecure(request),
          path: "/",
          maxAge: 1800,
        })
        return response
      }
    }
    const reason = oauthError === "invalid_scope" || oauthError === "access_denied" ? oauthError : "access_denied"
    return finish("error", reason)
  }

  if (!code) {
    console.error("whoop callback", "missing_code")
    return finish("error", "missing_code")
  }

  const exchanged = await exchangeWhoopCode(code, redirectUri)
  if (!exchanged.ok) {
    console.error("whoop callback", "token_exchange_failed", exchanged.status)
    return finish("error", "token_exchange_failed")
  }

  const saved = await saveWhoopAccount(exchanged.tokens)
  if (!saved) {
    console.error("whoop callback", "save_failed")
    return finish("error", "save_failed")
  }
  await syncLatestWhoop().catch((error: unknown) => {
    console.error("whoop callback", "sync", error instanceof Error ? error.message : "failed")
    return null
  })
  return finish("connected", undefined, !exchanged.tokens.refresh_token)
}

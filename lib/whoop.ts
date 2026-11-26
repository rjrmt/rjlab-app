import "server-only"

import { createHmac, randomBytes } from "node:crypto"

import { etDay } from "@/lib/et"
import { recoveryZone } from "@/lib/health"
import { safeEqual } from "@/lib/safe-equal"
import { getSupabaseAdmin, logCommandError } from "@/lib/supabase"
import { decryptSecret, encryptSecret } from "@/lib/token-box"

export const WHOOP_SCOPES = "read:recovery read:sleep read:cycles read:workout read:body_measurement"
export const WHOOP_STATE_COOKIE = "rj_whoop_state"
const PRODUCTION_REDIRECT = "https://www.rjlab.app/api/whoop/callback"
const WHOOP_ORIGIN = "https://api.prod.whoop.com"
const AUTH_URL = `${WHOOP_ORIGIN}/oauth/oauth2/auth`
const TOKEN_URL = `${WHOOP_ORIGIN}/oauth/oauth2/token`
const REVOKE_URL = `${WHOOP_ORIGIN}/oauth/oauth2/revoke`

const STATE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"

export type WhoopDailyRow = {
  day: string
  recovery_score: number | null
  recovery_zone: string | null
  hrv_ms: number | null
  resting_hr: number | null
  sleep_perf: number | null
  sleep_hours: number | null
  strain: number | null
  steps: number | null
  raw: Record<string, unknown> | null
  updated_at?: string
}

function envClean(name: string): string {
  return (process.env[name] ?? "").replace(/[\r\n]/g, "").trim()
}

export function whoopConfigured(): boolean {
  return Boolean(envClean("WHOOP_CLIENT_ID") && envClean("WHOOP_CLIENT_SECRET"))
}

export function whoopClientId(): string | null {
  return envClean("WHOOP_CLIENT_ID") || null
}

export function whoopClientSecret(): string | null {
  return envClean("WHOOP_CLIENT_SECRET") || null
}

export function whoopAuthorizeScopes(offline?: boolean): string {
  const requested = envClean("WHOOP_SCOPES")
  const scopes = (requested || WHOOP_SCOPES).split(/\s+/).filter((scope) => scope && scope !== "offline")
  const setting = envClean("WHOOP_INCLUDE_OFFLINE")
  const allowOffline = offline === false ? false : offline === true || setting === "1" || setting === "true" || setting === "yes"
  if (allowOffline) scopes.push("offline")
  return scopes.join(" ")
}

export function makeWhoopState(): string {
  const bytes = randomBytes(8)
  return [...bytes].map((byte) => STATE_ALPHABET[byte % STATE_ALPHABET.length]).join("")
}

export function whoopRedirectUri(request: Request): string {
  const configured = envClean("WHOOP_REDIRECT_URI")
  if (configured) return configured
  if (process.env.VERCEL || process.env.NODE_ENV === "production") return PRODUCTION_REDIRECT
  const url = new URL(request.url)
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || url.protocol.replace(":", "")
  const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host") || url.host
  return `${proto}://${host}/api/whoop/callback`
}

export function whoopAuthorizeUrl(state: string, redirectUri: string, offline?: boolean): string | null {
  const clientId = whoopClientId()
  if (!clientId) return null
  const url = new URL(AUTH_URL)
  url.searchParams.set("client_id", clientId)
  url.searchParams.set("redirect_uri", redirectUri)
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", whoopAuthorizeScopes(offline))
  url.searchParams.set("state", state)
  return url.toString()
}

export function whoopSignatureOk(rawBody: string, signature: string | null, timestamp: string | null): boolean {
  const secret = whoopClientSecret()
  if (!secret || !signature || !timestamp || !/^\d{1,16}$/.test(timestamp)) return false
  const numeric = Number(timestamp)
  const stampMs = numeric < 10_000_000_000 ? numeric * 1000 : numeric
  if (!Number.isFinite(stampMs) || Math.abs(Date.now() - stampMs) > 5 * 60 * 1000) return false
  const expected = createHmac("sha256", secret).update(`${timestamp}${rawBody}`).digest("base64")
  return safeEqual(expected, signature.trim())
}

export type TokenBag = {
  access_token: string
  refresh_token: string | null
  expires_in?: number
  scope?: string
}

export type TokenExchange =
  | { ok: true; tokens: TokenBag }
  | { ok: false; reason: "token_exchange_failed"; status: number }

function logWhoopHttp(status: number, parsed: unknown, raw: string) {
  const record = asRecord(parsed)
  const error = typeof record?.error === "string" ? record.error.replace(/[\r\n]/g, " ").slice(0, 80) : ""
  const description = typeof record?.error_description === "string" ? record.error_description.replace(/[\r\n]/g, " ").slice(0, 180) : ""
  if (error || description) {
    console.error("whoop token", status, error, description)
    return
  }
  const safe = raw.replace(/[A-Za-z0-9_\-.]{16,}/g, "[redacted]").replace(/[\r\n]/g, " ").slice(0, 180)
  console.error("whoop token", status, safe)
}

async function tokenRequest(body: URLSearchParams, scopeFallback = false): Promise<TokenExchange> {
  let response: Response
  try {
    response = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    })
  } catch (error) {
    console.error("whoop token", 0, error instanceof Error ? error.message : "network")
    return { ok: false, reason: "token_exchange_failed", status: 0 }
  }
  const raw = await response.text()
  let parsed: unknown = null
  try {
    parsed = raw ? JSON.parse(raw) : null
  } catch {
    parsed = null
  }
  if (!response.ok) {
    const record = asRecord(parsed)
    const rejectedScope = record?.error === "invalid_scope" && body.get("scope")?.includes("offline")
    if (rejectedScope && !scopeFallback) {
      console.error("whoop token", response.status, "invalid_scope", "retrying without offline")
      body.delete("scope")
      return tokenRequest(body, true)
    }
    logWhoopHttp(response.status, parsed, raw)
    return { ok: false, reason: "token_exchange_failed", status: response.status }
  }
  const record = asRecord(parsed)
  const access = typeof record?.access_token === "string" ? record.access_token : ""
  if (!access) {
    logWhoopHttp(response.status, parsed, raw)
    return { ok: false, reason: "token_exchange_failed", status: response.status }
  }
  const refresh = typeof record?.refresh_token === "string" && record.refresh_token ? record.refresh_token : null
  return {
    ok: true,
    tokens: {
      access_token: access,
      refresh_token: refresh,
      expires_in: typeof record?.expires_in === "number" ? record.expires_in : undefined,
      scope: typeof record?.scope === "string" ? record.scope : undefined,
    },
  }
}

export async function exchangeWhoopCode(code: string, redirectUri: string): Promise<TokenExchange> {
  const clientId = whoopClientId()
  const clientSecret = whoopClientSecret()
  if (!clientId || !clientSecret) return { ok: false, reason: "token_exchange_failed", status: 0 }
  const body = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: clientId,
    client_secret: clientSecret,
    redirect_uri: redirectUri,
  })
  return tokenRequest(body)
}

async function refreshWhoopToken(refreshToken: string): Promise<TokenBag | null> {
  const clientId = whoopClientId()
  const clientSecret = whoopClientSecret()
  if (!clientId || !clientSecret) return null
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: refreshToken,
    client_id: clientId,
    client_secret: clientSecret,
    scope: "offline",
  })
  const result = await tokenRequest(body)
  return result.ok ? result.tokens : null
}

type AccountRow = {
  id: string
  whoop_user_id: string
  access_token_enc: string
  refresh_token_enc: string | null
  expires_at: string
  scopes: string[] | null
}

async function whoopGet(path: string, accessToken: string): Promise<unknown | null> {
  const response = await fetch(`${WHOOP_ORIGIN}${path}`, {
    headers: { authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  })
  if (!response.ok) return null
  return response.json()
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function num(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value)
  return null
}

function recordsOf(payload: unknown): Record<string, unknown>[] {
  const bag = asRecord(payload)
  const records = bag?.records
  if (!Array.isArray(records)) return []
  return records.flatMap((item) => {
    const row = asRecord(item)
    return row ? [row] : []
  })
}

function latestRow(rows: Record<string, unknown>[]): Record<string, unknown> | null {
  if (rows.length === 0) return null
  const scored = rows.filter((row) => row.score_state === "SCORED" && asRecord(row.score))
  const pool = scored.length > 0 ? scored : rows
  return [...pool].sort((a, b) => stamp(b) - stamp(a))[0] ?? null
}

function stamp(row: Record<string, unknown>): number {
  const raw = row.updated_at || row.created_at || row.end || row.start
  const value = typeof raw === "string" ? Date.parse(raw) : 0
  return Number.isFinite(value) ? value : 0
}

function hoursBetween(start: unknown, end: unknown): number | null {
  if (typeof start !== "string" || typeof end !== "string") return null
  const ms = Date.parse(end) - Date.parse(start)
  if (!Number.isFinite(ms) || ms <= 0 || ms > 1000 * 60 * 60 * 16) return null
  return Math.round((ms / 3_600_000) * 10) / 10
}

function stageHours(summary: Record<string, unknown> | null, key: string): number {
  const value = num(summary?.[key])
  if (value == null || value < 0) return 0
  return Math.round((value / 3_600_000) * 10) / 10
}

export async function syncWhoopAccount(account: AccountRow): Promise<WhoopDailyRow | null> {
  try {
    return await syncWhoopAccountInner(account)
  } catch (error) {
    logCommandError(error)
    return null
  }
}

async function syncWhoopAccountInner(account: AccountRow): Promise<WhoopDailyRow | null> {
  const db = getSupabaseAdmin()
  if (!db) return null
  let access = decryptSecret(account.access_token_enc)
  let refresh = account.refresh_token_enc ? decryptSecret(account.refresh_token_enc) : null
  if (!access) return null
  const expires = Date.parse(account.expires_at)
  if (!Number.isFinite(expires) || expires < Date.now() + 60_000) {
    if (!refresh) return null
    const next = await refreshWhoopToken(refresh)
    if (!next?.access_token) return null
    access = next.access_token
    refresh = next.refresh_token || refresh
    const accessEnc = encryptSecret(access)
    const refreshEnc = encryptSecret(refresh)
    if (!accessEnc || !refreshEnc) return null
    const expiresIn = typeof next.expires_in === "number" ? next.expires_in : 3600
    await db
      .from("whoop_accounts")
      .update({
        access_token_enc: accessEnc,
        refresh_token_enc: refreshEnc,
        expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
        scopes: (next.scope || account.scopes?.join(" ") || WHOOP_SCOPES).split(/\s+/).filter(Boolean),
        updated_at: new Date().toISOString(),
      })
      .eq("id", account.id)
  }

  const [recoveryPayload, sleepPayload, cyclePayload] = await Promise.all([
    whoopGet("/v2/recovery?limit=5", access),
    whoopGet("/v2/activity/sleep?limit=5", access),
    whoopGet("/v2/cycle?limit=5", access),
  ])
  const recovery = latestRow(recordsOf(recoveryPayload))
  const sleep = latestRow(recordsOf(sleepPayload))
  const cycle = latestRow(recordsOf(cyclePayload))
  const recoveryScoreBag = asRecord(recovery?.score)
  const sleepScore = asRecord(sleep?.score)
  const cycleScore = asRecord(cycle?.score)
  const stages = asRecord(sleepScore?.stage_summary)
  const recoveryScore = num(recoveryScoreBag?.recovery_score)
  const when = typeof recovery?.created_at === "string" ? recovery.created_at : typeof sleep?.end === "string" ? sleep.end : null
  const day = when ? etDay(new Date(when)) : etDay()
  const sleepStages = stages
    ? {
        rem: stageHours(stages, "total_rem_sleep_time_milli"),
        deep: stageHours(stages, "total_slow_wave_sleep_time_milli"),
        light: stageHours(stages, "total_light_sleep_time_milli"),
        awake: stageHours(stages, "total_awake_time_milli"),
      }
    : null
  const row: WhoopDailyRow = {
    day,
    recovery_score: recoveryScore == null ? null : Math.round(recoveryScore),
    recovery_zone: recoveryScore == null ? null : recoveryZone(recoveryScore),
    hrv_ms: num(recoveryScoreBag?.hrv_rmssd_milli),
    resting_hr: num(recoveryScoreBag?.resting_heart_rate),
    sleep_perf: num(sleepScore?.sleep_performance_percentage) == null ? null : Math.round(num(sleepScore?.sleep_performance_percentage) as number),
    sleep_hours: hoursBetween(sleep?.start, sleep?.end),
    strain: num(cycleScore?.strain),
    steps: null,
    raw: {
      respiratoryRate: num(sleepScore?.respiratory_rate),
      sleepStages,
      recovery,
      sleep,
      cycle,
    },
  }
  const { error } = await db.from("whoop_daily").upsert({ ...row, updated_at: new Date().toISOString() }, { onConflict: "day" })
  if (error) {
    logCommandError(error.message)
    return null
  }
  return row
}

export async function loadWhoopAccount(): Promise<AccountRow | null> {
  const db = getSupabaseAdmin()
  if (!db) return null
  try {
    const { data, error } = await db
      .from("whoop_accounts")
      .select("id, whoop_user_id, access_token_enc, refresh_token_enc, expires_at, scopes")
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error || !data) {
      if (error) logCommandError(error.message)
      return null
    }
    return data as AccountRow
  } catch (error) {
    logCommandError(error)
    return null
  }
}

export async function readLatestWhoopDaily(): Promise<WhoopDailyRow | null> {
  const db = getSupabaseAdmin()
  if (!db) return null
  try {
    const { data, error } = await db
      .from("whoop_daily")
      .select("day, recovery_score, recovery_zone, hrv_ms, resting_hr, sleep_perf, sleep_hours, strain, steps, raw, updated_at")
      .order("day", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error || !data) {
      if (error) logCommandError(error.message)
      return null
    }
    return coerceDaily(data as Record<string, unknown>)
  } catch (error) {
    logCommandError(error)
    return null
  }
}

export async function saveWhoopAccount(tokens: TokenBag): Promise<boolean> {
  try {
    return await saveWhoopAccountInner(tokens)
  } catch (error) {
    logCommandError(error)
    return false
  }
}

async function saveWhoopAccountInner(tokens: TokenBag): Promise<boolean> {
  const db = getSupabaseAdmin()
  if (!db || !tokens.access_token) return false
  const accessEnc = encryptSecret(tokens.access_token)
  const refreshEnc = tokens.refresh_token ? encryptSecret(tokens.refresh_token) : null
  if (!accessEnc || (tokens.refresh_token && !refreshEnc)) return false
  const profile = asRecord(await whoopGet("/v2/user/profile/basic", tokens.access_token))
  const whoopUserId = profile?.user_id == null ? "primary" : String(profile.user_id)
  const expiresIn = typeof tokens.expires_in === "number" ? tokens.expires_in : 3600
  const { error } = await db.from("whoop_accounts").upsert(
    {
      whoop_user_id: whoopUserId.slice(0, 80),
      access_token_enc: accessEnc,
      refresh_token_enc: refreshEnc,
      expires_at: new Date(Date.now() + expiresIn * 1000).toISOString(),
      scopes: (tokens.scope || WHOOP_SCOPES).split(/\s+/).filter((scope) => scope !== "offline" || Boolean(tokens.refresh_token)),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "whoop_user_id" },
  )
  if (error) logCommandError(error.message)
  return !error
}

export async function syncLatestWhoop(): Promise<WhoopDailyRow | null> {
  try {
    const account = await loadWhoopAccount()
    if (!account) return readLatestWhoopDaily()
    return (await syncWhoopAccount(account)) ?? readLatestWhoopDaily()
  } catch (error) {
    logCommandError(error)
    return null
  }
}

export async function revokeWhoop(): Promise<{ configured: boolean; disconnected: boolean }> {
  try {
    return await revokeWhoopInner()
  } catch (error) {
    logCommandError(error)
    return { configured: true, disconnected: false }
  }
}

async function revokeWhoopInner(): Promise<{ configured: boolean; disconnected: boolean }> {
  const db = getSupabaseAdmin()
  if (!db) return { configured: false, disconnected: false }
  const account = await loadWhoopAccount()
  if (!account) return { configured: true, disconnected: true }
  const access = decryptSecret(account.access_token_enc)
  const clientId = whoopClientId()
  const clientSecret = whoopClientSecret()
  if (access && clientId && clientSecret) {
    const body = new URLSearchParams({ token: access, client_id: clientId, client_secret: clientSecret })
    await fetch(REVOKE_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    }).catch(() => undefined)
  }
  const removed = await db.from("whoop_accounts").delete().eq("id", account.id)
  if (removed.error) logCommandError(removed.error.message)
  return { configured: true, disconnected: true }
}

function coerceDaily(data: Record<string, unknown>): WhoopDailyRow {
  const raw = asRecord(data.raw)
  return {
    day: String(data.day),
    recovery_score: num(data.recovery_score) == null ? null : Math.round(num(data.recovery_score) as number),
    recovery_zone: typeof data.recovery_zone === "string" ? data.recovery_zone : null,
    hrv_ms: num(data.hrv_ms),
    resting_hr: num(data.resting_hr),
    sleep_perf: num(data.sleep_perf) == null ? null : Math.round(num(data.sleep_perf) as number),
    sleep_hours: num(data.sleep_hours),
    strain: num(data.strain),
    steps: num(data.steps) == null ? null : Math.round(num(data.steps) as number),
    raw,
    updated_at: typeof data.updated_at === "string" ? data.updated_at : undefined,
  }
}

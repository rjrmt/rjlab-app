import { NextResponse } from "next/server"

import { privateJson } from "@/lib/http"
import { readRequestSession } from "@/lib/session"
import { getSupabaseAdmin } from "@/lib/supabase"
import { loadWhoopAccount, readLatestWhoopDaily, syncLatestWhoop, whoopConfigured } from "@/lib/whoop"

export async function GET() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  if (!getSupabaseAdmin()) {
    return NextResponse.json({ ok: true, configured: false, whoop: whoopConfigured(), connected: false, refreshable: false, daily: null }, { headers: privateJson })
  }
  const account = await loadWhoopAccount().catch(() => null)
  const daily = await readLatestWhoopDaily().catch(() => null)
  return NextResponse.json(
    { ok: true, configured: true, whoop: whoopConfigured(), connected: Boolean(account), refreshable: Boolean(account?.refresh_token_enc), daily },
    { headers: privateJson },
  )
}

export async function POST() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  if (!getSupabaseAdmin()) {
    return NextResponse.json({ ok: true, configured: false, whoop: whoopConfigured(), connected: false, refreshable: false, daily: null }, { headers: privateJson })
  }
  if (!whoopConfigured()) {
    return NextResponse.json(
      { ok: true, configured: true, whoop: false, connected: false, refreshable: false, daily: await readLatestWhoopDaily().catch(() => null), message: "Whoop credentials are not set yet." },
      { headers: privateJson },
    )
  }
  const account = await loadWhoopAccount().catch(() => null)
  if (!account) {
    return NextResponse.json({ ok: true, configured: true, whoop: true, connected: false, refreshable: false, daily: null }, { headers: privateJson })
  }
  const daily = await syncLatestWhoop().catch(() => null)
  return NextResponse.json(
    { ok: Boolean(daily), configured: true, whoop: true, connected: true, refreshable: Boolean(account.refresh_token_enc), daily },
    { headers: privateJson },
  )
}

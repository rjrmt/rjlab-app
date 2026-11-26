import { after, NextResponse } from "next/server"

import { syncLatestWhoop, whoopSignatureOk } from "@/lib/whoop"

export async function POST(request: Request) {
  if (!process.env.WHOOP_CLIENT_SECRET?.trim()) {
    return NextResponse.json({ error: "Whoop webhook is not configured" }, { status: 503 })
  }
  const raw = await request.text()
  const ok = whoopSignatureOk(raw, request.headers.get("x-whoop-signature"), request.headers.get("x-whoop-signature-timestamp"))
  if (!ok) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  after(() => syncLatestWhoop().catch(() => null))
  return NextResponse.json({ ok: true })
}

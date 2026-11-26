import { NextResponse } from "next/server"

import { privateJson } from "@/lib/http"
import { readRequestSession } from "@/lib/session"
import { revokeWhoop } from "@/lib/whoop"

export async function POST() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: privateJson })
  const result = await revokeWhoop().catch(() => ({ configured: false, disconnected: false }))
  return NextResponse.json({ ok: true, ...result }, { headers: privateJson })
}
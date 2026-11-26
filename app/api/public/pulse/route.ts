import { NextResponse } from "next/server"

import { loadPulse } from "@/lib/public-feeds"
import type { PublicPulse } from "@/lib/public-types"

export async function GET() {
  try {
    const pulse = await loadPulse()
    return NextResponse.json(pulse, {
      headers: { "Cache-Control": pulse.ok ? "public, max-age=60" : "public, max-age=15" },
    })
  } catch {
    const empty: PublicPulse = {
      ok: false,
      quakesFallback: true,
      alertsFallback: true,
      quakes: [],
      alerts: [],
      updatedAt: new Date().toISOString(),
    }
    return NextResponse.json(empty, { headers: { "Cache-Control": "public, max-age=15" } })
  }
}

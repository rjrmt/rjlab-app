import { NextResponse } from "next/server"

import { readRequestSession } from "@/lib/session"
import { getStore } from "@/lib/store"

const headers = { "Cache-Control": "private, no-store" }

export async function GET() {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers })
  const state = await getStore().read()
  return NextResponse.json(state, { headers })
}

export async function POST(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers })

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400, headers })
  }

  const result = await getStore().applyAction(body)
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400, headers })
  return NextResponse.json(result.state, { headers })
}

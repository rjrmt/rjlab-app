import { NextResponse } from "next/server"

import type { BriefingPush } from "@/lib/mutate"
import { getStore } from "@/lib/store"
import { authorizedWebhook, webhookSecret } from "@/lib/webhook-auth"

export async function POST(request: Request) {
  if (!webhookSecret()) {
    return NextResponse.json({ error: "Webhook is not configured" }, { status: 503 })
  }
  if (!authorizedWebhook(request.headers.get("authorization"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: BriefingPush
  try {
    body = (await request.json()) as BriefingPush
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const result = await getStore().applyBriefing(body)
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 })
  }
  return NextResponse.json({
    ok: true,
    revision: result.state.revision,
    updatedAt: result.state.updatedAt,
    example: result.state.example,
  })
}

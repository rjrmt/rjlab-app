import { NextResponse } from "next/server"

import { loadArticle } from "@/lib/news"
import { readRequestSession } from "@/lib/session"

const headers = { "Cache-Control": "private, no-store" }

export async function GET(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers })
  const rawUrl = new URL(request.url).searchParams.get("url") ?? ""
  if (!rawUrl || rawUrl.length > 2000) {
    return NextResponse.json({ error: "Missing story." }, { status: 400, headers })
  }
  const result = await loadArticle(rawUrl)
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status, headers })
  return NextResponse.json(result, { headers })
}

import { NextResponse } from "next/server"

import { loadPaper } from "@/lib/news"
import { readRequestSession } from "@/lib/session"

const headers = { "Cache-Control": "private, no-store" }

export async function GET(request: Request) {
  const session = await readRequestSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers })
  const refresh = new URL(request.url).searchParams.get("refresh") === "1"
  try {
    const paper = await loadPaper(refresh)
    return NextResponse.json(paper, { headers })
  } catch {
    return NextResponse.json(
      { ok: false, updatedAt: new Date().toISOString(), stories: [], feeds: [], error: "The paper did not load." },
      { status: 200, headers },
    )
  }
}

import { NextResponse } from "next/server"

import { loadPaper } from "@/lib/news"
import type { NewsStory } from "@/lib/news-types"
import type { PublicHeadline, PublicHeadlines } from "@/lib/public-types"

export const dynamic = "force-dynamic"

const etDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

/**
 * Public headlines only. Titles, sources, and story URLs from the same curated
 * feeds as the private paper. Saved stories, excerpts, and images stay off this route.
 */
export async function GET() {
  try {
    const paper = await loadPaper(false)
    const body = pack(paper.stories, paper.updatedAt)
    return NextResponse.json(body, {
      headers: { "Cache-Control": body.ok ? "public, max-age=300" : "public, max-age=60" },
    })
  } catch {
    const empty: PublicHeadlines = {
      ok: false,
      scope: "latest",
      updatedAt: new Date().toISOString(),
      headlines: [],
    }
    return NextResponse.json(empty, { headers: { "Cache-Control": "public, max-age=60" } })
  }
}

function pack(stories: NewsStory[], updatedAt: string): PublicHeadlines {
  const dated = [...stories].sort((a, b) => stamp(b) - stamp(a))
  const today = dated.filter((story) => isSameEtDay(story.publishedAt))
  const pool = today.length >= 2 ? today : dated
  const local = pool.find((story) => story.section === "local")
  const rest = pool.filter((story) => story !== local)
  const chosen = (local ? [local, ...rest] : pool).slice(0, 3).map(toPublic)
  return {
    ok: chosen.length > 0,
    scope: today.length >= 2 ? "today" : "latest",
    updatedAt,
    headlines: chosen,
  }
}

function toPublic(story: NewsStory): PublicHeadline {
  return {
    id: story.id,
    title: story.title,
    source: story.source,
    url: story.url,
    publishedAt: story.publishedAt,
    section: story.section,
  }
}

function isSameEtDay(iso: string | null, now = new Date()): boolean {
  if (!iso) return false
  const time = Date.parse(iso)
  if (Number.isNaN(time)) return false
  return etDay.format(new Date(time)) === etDay.format(now)
}

function stamp(story: NewsStory): number {
  const value = story.publishedAt ? Date.parse(story.publishedAt) : 0
  return Number.isFinite(value) ? value : 0
}

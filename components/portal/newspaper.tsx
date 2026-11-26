"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

import { HudFrame, Kicker } from "@/components/hud-frame"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { NEWS_SECTIONS, type NewsSectionId } from "@/lib/news-feeds"
import type { NewsArticle, NewsPaper, NewsStory } from "@/lib/news-types"
import { cn } from "@/lib/utils"

type Filter = "all" | NewsSectionId

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "local", label: "Local" },
  { id: "us", label: "US" },
  { id: "world", label: "World" },
]

export function Newspaper() {
  const { paper, error, loading, refresh } = usePaper()
  const [filter, setFilter] = useState<Filter>("all")
  const [story, setStory] = useState<NewsStory | null>(null)

  const sections = NEWS_SECTIONS.filter((section) => filter === "all" || section.id === filter).map((section) => ({
    ...section,
    stories: (paper?.stories ?? []).filter((item) => item.section === section.id),
  }))

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.32em] text-amber-200/80">FORT LAUDERDALE EDITION</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">The Lab Paper</h1>
          <p className="mt-1 text-sm text-cyan-50/60">{editionDate(paper?.updatedAt)}</p>
        </div>
        <div className="flex items-center gap-3">
          <p className="nums font-mono text-[11px] text-cyan-100/55">
            {paper ? `Updated ${formatWhen(paper.updatedAt)} ET` : "Setting type"}
          </p>
          <Button type="button" variant="outline" className="h-11" onClick={() => void refresh()} disabled={loading}>
            Refresh
          </Button>
        </div>
      </header>

      <div role="radiogroup" aria-label="Paper sections" className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={filter === item.id}
            className={cn(
              "h-11 rounded-full px-4 text-sm",
              filter === item.id ? "bg-cyan-200 text-slate-950" : "border border-cyan-100/20 text-cyan-50/75",
            )}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && !paper ? <PaperSkeleton /> : null}
      {error && !paper ? <p className="text-sm text-amber-100/80">The wire is quiet. Refresh to try the desks again.</p> : null}
      {paper && !paper.ok ? <p className="text-sm text-amber-100/80">No stories came back. Refresh in a moment.</p> : null}

      <div className={cn("grid gap-8", filter === "all" && "lg:grid-cols-3")}>
        {sections.map((section) => (
          <section key={section.id} aria-label={section.label}>
            <div className="border-t border-cyan-100/25 pt-3">
              <p className="font-mono text-[10px] tracking-[0.28em] text-cyan-100/70">{section.label.toUpperCase()}</p>
              <p className="mt-1 text-xs text-cyan-50/45">{section.kicker}</p>
            </div>
            {section.stories.length === 0 ? (
              <p className="mt-4 text-sm text-cyan-50/55">This section is quiet.</p>
            ) : (
              <ol className="mt-4 grid gap-5">
                {section.stories.map((item, index) => (
                  <li key={item.id} className={index === 0 ? "" : "border-t border-white/8 pt-4"}>
                    <button type="button" className="block w-full text-left" onClick={() => setStory(item)}>
                      <p className="font-mono text-[10px] tracking-[0.14em] text-amber-100/70">
                        {item.source}
                        {item.publishedAt ? ` · ${formatWhen(item.publishedAt)} ET` : ""}
                      </p>
                      <h2 className={cn("mt-1 font-medium tracking-tight", index === 0 ? "text-xl leading-7" : "text-base leading-6")}>
                        {item.title}
                      </h2>
                      {item.excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-6 text-cyan-50/65">{item.excerpt}</p> : null}
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>

      {paper ? <FeedNotes feeds={paper.feeds} /> : null}
      <Reader story={story} onClose={() => setStory(null)} />
    </div>
  )
}

export function NewsPreview() {
  const { paper, loading, error } = usePaper()
  const leads = NEWS_SECTIONS.map((section) => ({
    section,
    story: paper?.stories.find((item) => item.section === section.id),
  })).filter((row) => row.story)

  return (
    <HudFrame className="h-full p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Kicker tone="amber">Newspaper</Kicker>
          <h2 className="text-sm font-medium">The Lab Paper</h2>
        </div>
        <Link href="/portal/news" className="font-mono text-[10px] tracking-[0.16em] text-cyan-100/70">
          OPEN
        </Link>
      </div>
      {loading && !paper ? <div className="mt-4 h-24 animate-pulse rounded-2xl bg-cyan-100/10" /> : null}
      {error && !paper ? <p className="mt-4 text-sm text-amber-100/80">The paper link dropped.</p> : null}
      <ul className="mt-4 grid gap-3">
        {leads.map((row) => (
          <li key={row.section.id}>
            <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-100/50">{row.section.label.toUpperCase()}</p>
            <p className="mt-0.5 text-sm leading-5">{row.story?.title}</p>
          </li>
        ))}
      </ul>
      {paper && leads.length === 0 ? <p className="mt-4 text-sm text-cyan-50/60">No stories in this edition.</p> : null}
    </HudFrame>
  )
}

function Reader({ story, onClose }: { story: NewsStory | null; onClose: () => void }) {
  return (
    <Dialog open={story !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[min(86dvh,840px)] overflow-y-auto bg-[#0d111a] p-6 sm:max-w-2xl sm:p-8">
        {story ? <ReaderBody key={story.id} story={story} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function ReaderBody({ story }: { story: NewsStory }) {
  const [article, setArticle] = useState<NewsArticle | null>(null)
  const [reading, setReading] = useState(true)

  useEffect(() => {
    let cancel = false
    const url = `/api/news/article?url=${encodeURIComponent(story.url)}`
    fetch(url, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("article")
        return (await response.json()) as NewsArticle
      })
      .then((next) => {
        if (!cancel) setArticle(next)
      })
      .catch(() => {
        if (!cancel) {
          setArticle({
            ok: false,
            title: story.title,
            source: story.source,
            url: story.url,
            publishedAt: story.publishedAt,
            excerpt: story.excerpt,
            paragraphs: [],
            note: "The page did not open from here. The excerpt above is the readable text.",
          })
        }
      })
      .finally(() => {
        if (!cancel) setReading(false)
      })
    return () => {
      cancel = true
    }
  }, [story])

  return (
    <>
      <DialogHeader>
        <p className="font-mono text-[10px] tracking-[0.22em] text-amber-100/75">
          {story.source}
          {story.publishedAt ? ` · ${formatWhen(story.publishedAt)} ET` : ""}
        </p>
        <DialogTitle className="text-2xl leading-8 tracking-tight">{story.title}</DialogTitle>
        <DialogDescription className="text-sm leading-6 text-cyan-50/70">
          {story.excerpt || "No excerpt in the feed."}
        </DialogDescription>
      </DialogHeader>
      {reading ? <p className="font-mono text-[11px] tracking-[0.16em] text-cyan-100/50">SETTING TYPE</p> : null}
      {article && article.paragraphs.length > 0 ? (
        <div className="grid gap-4">
          {article.paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 48)} className="text-[15px] leading-7 text-cyan-50/85">
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}
      {article && article.paragraphs.length === 0 && article.note ? (
        <p className="text-sm text-amber-100/80">{article.note}</p>
      ) : null}
      <p className="pt-2">
        <a
          href={story.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-[10px] tracking-[0.16em] text-cyan-100/45 underline-offset-4 hover:text-cyan-100 hover:underline"
        >
          Open original
        </a>
      </p>
    </>
  )
}

function FeedNotes({ feeds }: { feeds: NewsPaper["feeds"] }) {
  const quiet = feeds.filter((feed) => !feed.ok)
  if (quiet.length === 0) return null
  return (
    <p className="font-mono text-[10px] tracking-[0.12em] text-cyan-100/40">
      Quiet desks: {quiet.map((feed) => feed.source).join(" · ")}
    </p>
  )
}

function PaperSkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {NEWS_SECTIONS.map((section) => (
        <div key={section.id} className="h-64 animate-pulse rounded-3xl bg-cyan-100/8" />
      ))}
    </div>
  )
}

function usePaper() {
  const [paper, setPaper] = useState<NewsPaper | null>(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancel = false
    fetch("/api/news", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("news")
        return (await response.json()) as NewsPaper
      })
      .then((next) => {
        if (!cancel) setPaper(next)
      })
      .catch(() => {
        if (!cancel) setError(true)
      })
      .finally(() => {
        if (!cancel) setLoading(false)
      })
    return () => {
      cancel = true
    }
  }, [])

  async function refresh() {
    setLoading(true)
    setError(false)
    try {
      const response = await fetch("/api/news?refresh=1", { cache: "no-store" })
      if (!response.ok) throw new Error("news")
      setPaper((await response.json()) as NewsPaper)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  return { paper, error, loading, refresh }
}

function editionDate(iso: string | undefined): string {
  const date = iso ? new Date(iso) : new Date()
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date)
}

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso))
}

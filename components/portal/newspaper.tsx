"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ART } from "@/lib/art"
import { NEWS_SECTIONS, type NewsSectionId } from "@/lib/news-feeds"
import type { NewsArticle, NewsPaper, NewsStory } from "@/lib/news-types"
import { cn } from "@/lib/utils"

type Filter = "all" | NewsSectionId | "saved"

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "local", label: "Local" },
  { id: "us", label: "US" },
  { id: "world", label: "World" },
  { id: "saved", label: "Saved" },
]

type SavedRow = {
  id: string
  url: string
  title: string
  source: string | null
  section: string | null
  excerpt: string | null
  image_url: string | null
  published_at: string | null
}

export function Newspaper() {
  const { paper, error, loading, refresh } = usePaper()
  const reading = useReadingList()
  const [filter, setFilter] = useState<Filter>("all")
  const [story, setStory] = useState<NewsStory | null>(null)

  const sections = NEWS_SECTIONS.filter((section) => filter === "all" || section.id === filter).map((section) => ({
    ...section,
    stories: (paper?.stories ?? []).filter((item) => item.section === section.id),
  }))
  const lead = newest(sections.flatMap((section) => section.stories))
  const columns = sections.map((section) => ({
    ...section,
    stories: section.stories.filter((item) => item.id !== lead?.id),
  }))

  return (
    <div className="mx-auto grid max-w-6xl gap-8">
      <header className="border-y border-black/10 py-6 text-center">
        <p className="text-[12px] font-medium tracking-[0.16em] text-[#6e6e73] uppercase">
          {editionDate(paper?.updatedAt)} · Fort Lauderdale edition
        </p>
        <h1 className="font-semibold mt-2 text-[44px] leading-none tracking-[-0.03em] text-[#1d1d1f] sm:text-[64px]">
          The RJ Lab Paper
        </h1>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <p className="nums text-[13px] text-[#A1A1AA]">{paper ? `Updated ${formatWhen(paper.updatedAt)} ET` : "Setting type"}</p>
          <Button type="button" variant="outline" className="h-11 rounded-full" onClick={() => void refresh()} disabled={loading}>
            Refresh
          </Button>
        </div>
      </header>

      <div role="radiogroup" aria-label="Paper sections" className="flex flex-wrap justify-center gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={filter === item.id}
            className={cn(
              "h-11 rounded-full px-4 text-[15px]",
              filter === item.id ? "bg-[#0071e3] text-white" : "bg-black/5 text-[#6e6e73]",
            )}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && !paper ? <PaperSkeleton /> : null}
      {error && !paper ? <p className="text-[15px] text-[#FFE9A0]">The wire is quiet. Refresh to try the desks again.</p> : null}
      {paper && !paper.ok ? <p className="text-[15px] text-[#FFE9A0]">No stories came back. Refresh in a moment.</p> : null}

      {filter === "saved" ? (
        <SavedList rows={reading.rows} onOpen={(row) => setStory(savedStory(row))} onRemove={(row) => void reading.remove(row.url)} />
      ) : null}

      {filter !== "saved" && lead ? (
        <div className="relative grid overflow-hidden rounded-[28px] text-left ring-1 ring-white/12 lg:grid-cols-2">
          <button type="button" className="grid text-left lg:col-span-2 lg:grid-cols-2" onClick={() => setStory(lead)}>
            <StoryMedia story={lead} className="min-h-[240px] lg:min-h-[460px]" priority />
            <span className="flex flex-col justify-end gap-3 bg-[#141210] p-6 pb-20 sm:p-8">
              <span className="text-[11px] font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">
                Lead cover · {labelFor(lead.section)}
              </span>
              <span className="font-semibold text-[32px] leading-[1.12] tracking-[-0.03em] text-[#1d1d1f] sm:text-[40px]">{lead.title}</span>
              {lead.excerpt ? <span className="line-clamp-4 text-[17px] leading-7 text-[#6e6e73]">{lead.excerpt}</span> : null}
              <span className="text-[13px] text-[#A1A1AA]">
                {lead.source}
                {lead.publishedAt ? ` · ${formatWhen(lead.publishedAt)} ET` : ""}
              </span>
            </span>
          </button>
          <div className="absolute bottom-6 left-6 z-10 sm:left-auto sm:right-8">
            <Bookmark on={reading.has(lead.url)} onClick={() => void reading.toggle(lead)} />
          </div>
        </div>
      ) : null}

      {filter === "saved" ? null : <div className={cn("grid gap-10", filter === "all" && "lg:grid-cols-3")}>
        {columns.map((section) => (
          <section key={section.id} aria-label={section.label}>
            <div className="border-t-2 border-black/10 pt-3">
              <h2 className="font-semibold text-[28px] tracking-[-0.03em]">{section.label}</h2>
              <p className="mt-1 text-[13px] text-[#A1A1AA]">{section.kicker}</p>
            </div>
            {section.stories.length === 0 ? (
              <p className="mt-4 text-[15px] text-[#A1A1AA]">{lead ? "The lead carries this section." : "This section is quiet."}</p>
            ) : (
              <ol className="mt-4 grid gap-4">
                {section.stories.map((item) => (
                  <li key={item.id}>
                    <div className="grid grid-cols-[96px_1fr_auto] items-center gap-3">
                      <button type="button" className="col-span-2 grid grid-cols-[96px_1fr] gap-3 text-left" onClick={() => setStory(item)}>
                        <StoryMedia story={item} className="h-[72px] w-24 rounded-xl" />
                        <span>
                          <span className="text-[12px] text-[#A1A1AA]">
                            {item.source}
                            {item.publishedAt ? ` · ${formatWhen(item.publishedAt)} ET` : ""}
                          </span>
                          <span className="font-semibold mt-1 block text-[18px] leading-6 tracking-[-0.02em] text-[#1d1d1f]">{item.title}</span>
                        </span>
                      </button>
                      <Bookmark on={reading.has(item.url)} onClick={() => void reading.toggle(item)} compact />
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </div>}

      {paper && filter !== "saved" ? <FeedNotes feeds={paper.feeds} /> : null}
      <Reader story={story} saved={story ? reading.has(story.url) : false} onSave={() => { if (story) void reading.toggle(story) }} onClose={() => setStory(null)} />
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
    <div className="glass-card overflow-hidden rounded-[28px] bg-[#141210]">
      <div className="flex items-end justify-between gap-3 border-b border-black/8 px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">Fort Lauderdale edition</p>
          <h2 className="font-semibold text-[28px] tracking-[-0.03em]">The RJ Lab Paper</h2>
        </div>
        <Link href="/portal/news" className="grid h-11 place-items-center rounded-full px-3 text-[13px] text-[#1d1d1f]">
          Open
        </Link>
      </div>
      {loading && !paper ? <div className="h-28 animate-pulse bg-black/5" /> : null}
      {error && !paper ? <p className="px-5 py-4 text-[15px] text-[#FFE9A0]">The paper link dropped.</p> : null}
      <ul className="grid gap-px bg-black/5 sm:grid-cols-3">
        {leads.map((row) => (
          <li key={row.section.id} className="bg-[#141210]">
            <Link href="/portal/news" className="block">
              {row.story ? <StoryMedia story={row.story} className="h-28" /> : null}
              <span className="block px-4 py-3">
                <span className="text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">{row.section.label}</span>
                <span className="font-semibold mt-1 block text-[16px] leading-5 text-[#1d1d1f]">{row.story?.title}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {paper && leads.length === 0 ? <p className="px-5 py-4 text-[15px] text-[#A1A1AA]">No stories in this edition.</p> : null}
    </div>
  )
}

function StoryMedia({ story, className, priority = false }: { story: NewsStory; className?: string; priority?: boolean }) {
  const fallback = ART.news[story.section]
  const [src, setSrc] = useState(story.image || fallback)
  const local = src.startsWith("/")

  return (
    <span className={cn("relative block overflow-hidden bg-[#1c1a17]", className)}>
      {local ? (
        <Image src={src} alt="" fill sizes="(min-width: 1024px) 640px, 100vw" className="object-cover" priority={priority} />
      ) : (
        <img // eslint-disable-line @next/next/no-img-element -- publisher CDNs stay off next/image; a broken URL falls back to local art
          src={src}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setSrc(fallback)}
        />
      )}
    </span>
  )
}

function Reader({
  story,
  saved,
  onSave,
  onClose,
}: {
  story: NewsStory | null
  saved: boolean
  onSave: () => void
  onClose: () => void
}) {
  return (
    <Dialog open={story !== null} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[min(92dvh,920px)] overflow-y-auto bg-white p-0 sm:max-w-3xl [&_[data-slot=dialog-close]]:bg-black/55 [&_[data-slot=dialog-close]]:text-white">
        {story ? <ReaderBody key={story.id} story={story} saved={saved} onSave={onSave} /> : null}
      </DialogContent>
    </Dialog>
  )
}

function ReaderBody({ story, saved, onSave }: { story: NewsStory; saved: boolean; onSave: () => void }) {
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
      <StoryMedia story={story} className="h-64 sm:h-80" />
      <div className="grid gap-5 px-6 py-8 sm:px-10">
        <DialogHeader>
          <p className="text-[12px] font-medium tracking-[0.14em] text-[#A1A1AA] uppercase">
            {story.source}
            {story.publishedAt ? ` · ${formatWhen(story.publishedAt)} ET` : ""}
          </p>
          <DialogTitle className="text-[32px] leading-[1.15] font-semibold tracking-[-0.022em] text-[#1d1d1f] sm:text-[40px]">
            {story.title}
          </DialogTitle>
          <DialogDescription className="text-[18px] leading-7 font-normal text-[#6e6e73]">
            {story.excerpt || "No excerpt in the feed."}
          </DialogDescription>
          <Bookmark on={saved} onClick={onSave} />
        </DialogHeader>
        {reading ? <p className="text-[13px] tracking-[0.12em] text-[#A1A1AA] uppercase">Setting type</p> : null}
        {article && article.paragraphs.length > 0 ? (
          <div className="grid gap-5">
            {article.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="text-[17px] leading-7 font-normal text-[#6e6e73]">
                {paragraph}
              </p>
            ))}
          </div>
        ) : null}
        {article && article.paragraphs.length === 0 && article.note ? (
          <p className="text-[15px] text-[#FFE9A0]">{article.note}</p>
        ) : null}
        <p>
          <a
            href={story.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] text-[#A1A1AA] underline-offset-4 hover:text-[#1d1d1f] hover:underline"
          >
            Open original
          </a>
        </p>
      </div>
    </>
  )
}

function FeedNotes({ feeds }: { feeds: NewsPaper["feeds"] }) {
  const quiet = feeds.filter((feed) => !feed.ok)
  if (quiet.length === 0) return null
  return <p className="text-[12px] text-[#A1A1AA]">Quiet desks: {quiet.map((feed) => feed.source).join(" · ")}</p>
}

function PaperSkeleton() {
  return (
    <div className="grid gap-4">
      <div className="h-72 animate-pulse rounded-[28px] bg-black/5" />
      <div className="grid gap-4 lg:grid-cols-3">
        {NEWS_SECTIONS.map((section) => (
          <div key={section.id} className="h-48 animate-pulse rounded-3xl bg-black/5" />
        ))}
      </div>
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

function newest(stories: NewsStory[]): NewsStory | null {
  return stories.reduce<NewsStory | null>((lead, story) => {
    if (!lead) return story
    return stamp(story) > stamp(lead) ? story : lead
  }, null)
}

function stamp(story: NewsStory): number {
  const value = story.publishedAt ? Date.parse(story.publishedAt) : 0
  return Number.isFinite(value) ? value : 0
}

function labelFor(section: NewsSectionId): string {
  return NEWS_SECTIONS.find((item) => item.id === section)?.label ?? section
}

function editionDate(iso: string | undefined): string {
  const date = iso ? new Date(iso) : new Date()
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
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

const SAVED_KEY = "rj-cc-saved-news"

function Bookmark({ on, onClick, compact = false }: { on: boolean; onClick: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Remove from reading list" : "Save to Reading List"}
      className={cn("h-11 rounded-full px-4 text-[13px] font-semibold", on ? "bg-[#1d1d1f] text-white" : "bg-black/5 text-[#1d1d1f]")}
      onClick={(event) => {
        event.stopPropagation()
        onClick()
      }}
    >
      {compact ? (on ? "Saved" : "Save") : on ? "Saved" : "Save to Reading List"}
    </button>
  )
}

function SavedList({ rows, onOpen, onRemove }: { rows: SavedRow[]; onOpen: (row: SavedRow) => void; onRemove: (row: SavedRow) => void }) {
  if (rows.length === 0) return <p className="text-[15px] text-[#A1A1AA]">Nothing saved yet. Bookmark a story and it stays here.</p>
  return (
    <ol className="grid gap-4">
      {rows.map((row) => (
        <li key={row.url} className="grid items-center gap-3 rounded-[22px] bg-white/4 p-3 sm:grid-cols-[1fr_auto]">
          <button type="button" className="text-left" onClick={() => onOpen(row)}>
            <span className="text-[12px] text-[#A1A1AA]">{row.source || "Saved"}</span>
            <span className="font-semibold mt-1 block text-[20px] leading-6 text-[#1d1d1f]">{row.title}</span>
          </button>
          <Bookmark on onClick={() => onRemove(row)} compact />
        </li>
      ))}
    </ol>
  )
}

function savedStory(row: SavedRow): NewsStory {
  const section: NewsSectionId = row.section === "local" || row.section === "us" || row.section === "world" ? row.section : "world"
  return {
    id: row.id,
    section,
    source: row.source || "Saved",
    title: row.title,
    url: row.url,
    publishedAt: row.published_at,
    excerpt: row.excerpt || "",
    image: row.image_url,
  }
}

function useReadingList() {
  const [rows, setRows] = useState<SavedRow[]>([])
  const [configured, setConfigured] = useState<boolean | null>(null)

  useEffect(() => {
    let cancel = false
    fetch("/api/news/saved", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((body: { configured?: boolean; stories?: SavedRow[] } | null) => {
        if (cancel || !body) return
        const remote = body.configured === true
        setConfigured(remote)
        setRows(remote ? body.stories ?? [] : readSaved())
      })
      .catch(() => {
        if (!cancel) {
          setConfigured(false)
          setRows(readSaved())
        }
      })
    return () => {
      cancel = true
    }
  }, [])

  async function toggle(story: NewsStory) {
    if (rows.some((row) => row.url === story.url)) {
      await remove(story.url)
      return
    }
    const row = rowFromStory(story)
    if (configured === false) {
      const next = [row, ...rows].slice(0, 60)
      writeSaved(next)
      setRows(next)
      return
    }
    const response = await fetch("/api/news/saved", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        url: story.url,
        title: story.title,
        source: story.source,
        section: story.section,
        excerpt: story.excerpt,
        image: story.image,
        publishedAt: story.publishedAt,
      }),
    })
    const body = (await response.json().catch(() => null)) as { story?: SavedRow } | null
    if (body?.story) setRows((current) => [body.story as SavedRow, ...current.filter((item) => item.url !== story.url)])
    else setRows((current) => [row, ...current])
  }

  async function remove(url: string) {
    setRows((current) => {
      const next = current.filter((row) => row.url !== url)
      if (configured === false) writeSaved(next)
      return next
    })
    if (configured === false) return
    await fetch(`/api/news/saved?url=${encodeURIComponent(url)}`, { method: "DELETE" })
  }

  return { rows, toggle, remove, has: (url: string) => rows.some((row) => row.url === url) }
}

function rowFromStory(story: NewsStory): SavedRow {
  return {
    id: story.id,
    url: story.url,
    title: story.title,
    source: story.source,
    section: story.section,
    excerpt: story.excerpt,
    image_url: story.image,
    published_at: story.publishedAt,
  }
}

function readSaved(): SavedRow[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]") as SavedRow[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeSaved(rows: SavedRow[]) {
  localStorage.setItem(SAVED_KEY, JSON.stringify(rows.slice(0, 60)))
}

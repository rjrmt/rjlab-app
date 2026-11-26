import "server-only"

import { createHash } from "node:crypto"
import { lookup } from "node:dns/promises"
import { isIP } from "node:net"

import { NEWS_FEEDS, NEWS_SECTIONS, type NewsFeed } from "@/lib/news-feeds"
import type { NewsArticle, NewsPaper, NewsStory } from "@/lib/news-types"

const USER_AGENT = "RJLabCommandCenter/1.0 (https://rjlab.app; news-reader)"
const PAPER_TTL_MS = 15 * 60 * 1000
const FEED_TIMEOUT_MS = 8_000
const ARTICLE_TIMEOUT_MS = 8_000
const FEED_BYTES = 500_000
const ARTICLE_BYTES = 800_000
const STORIES_PER_FEED = 8
const STORIES_PER_SECTION = 10

export type { NewsArticle, NewsPaper, NewsStory }

type CacheEntry<T> = { at: number; value: T }

let paperCache: CacheEntry<NewsPaper> | null = null
let paperInflight: Promise<NewsPaper> | null = null
const articleCache = new Map<string, CacheEntry<NewsArticle>>()

export async function loadPaper(force = false): Promise<NewsPaper> {
  if (!force && paperCache && Date.now() - paperCache.at < PAPER_TTL_MS) return paperCache.value
  if (paperInflight) return paperInflight
  paperInflight = fetchPaper()
    .then((paper) => {
      paperCache = { at: Date.now(), value: paper }
      return paper
    })
    .finally(() => {
      paperInflight = null
    })
  return paperInflight
}

export async function loadArticle(rawUrl: string): Promise<NewsArticle | { error: string; status: number }> {
  const paper = await loadPaper(false)
  const story = paper.stories.find((item) => sameStoryUrl(item.url, rawUrl))
  if (!story) return { error: "That story is not in the current paper.", status: 403 }

  const cached = articleCache.get(story.url)
  if (cached && Date.now() - cached.at < PAPER_TTL_MS) return cached.value

  const article = await extractArticle(story)
  articleCache.set(story.url, { at: Date.now(), value: article })
  return article
}

async function fetchPaper(): Promise<NewsPaper> {
  const results = await Promise.all(NEWS_FEEDS.map((feed) => loadFeed(feed)))
  const stories: NewsStory[] = []
  for (const section of NEWS_SECTIONS) {
    const rows = results
      .filter((result) => result.feed.section === section.id)
      .flatMap((result) => result.stories)
      .sort(byDate)
    const seen = new Set<string>()
    for (const story of rows) {
      const key = canon(story.url)
      if (seen.has(key)) continue
      seen.add(key)
      stories.push(story)
      if (seen.size >= STORIES_PER_SECTION) break
    }
  }
  const feeds = results.map((result) => ({
    id: result.feed.id,
    source: result.feed.source,
    section: result.feed.section,
    ok: result.ok,
  }))
  return {
    ok: stories.length > 0,
    updatedAt: new Date().toISOString(),
    stories,
    feeds,
  }
}

async function loadFeed(feed: NewsFeed): Promise<{ feed: NewsFeed; stories: NewsStory[]; ok: boolean }> {
  try {
    const xml = await fetchPublicText(feed.url, FEED_BYTES, FEED_TIMEOUT_MS, "xml")
    const stories = parseFeed(xml, feed).slice(0, STORIES_PER_FEED)
    return { feed, stories, ok: stories.length > 0 }
  } catch {
    return { feed, stories: [], ok: false }
  }
}

async function extractArticle(story: NewsStory): Promise<NewsArticle> {
  try {
    const html = await fetchPublicText(story.url, ARTICLE_BYTES, ARTICLE_TIMEOUT_MS, "html")
    const paragraphs = extractParagraphs(html)
    if (paragraphs.length === 0) {
      return {
        ok: false,
        title: story.title,
        source: story.source,
        url: story.url,
        publishedAt: story.publishedAt,
        excerpt: story.excerpt,
        paragraphs: [],
        note: "The page did not yield a clean story. The RSS excerpt is the readable text.",
      }
    }
    return {
      ok: true,
      title: story.title,
      source: story.source,
      url: story.url,
      publishedAt: story.publishedAt,
      excerpt: story.excerpt,
      paragraphs,
      note: "",
    }
  } catch {
    return {
      ok: false,
      title: story.title,
      source: story.source,
      url: story.url,
      publishedAt: story.publishedAt,
      excerpt: story.excerpt,
      paragraphs: [],
      note: "The page did not open from here. The RSS excerpt is still on the desk.",
    }
  }
}

async function fetchPublicText(
  rawUrl: string,
  maxBytes: number,
  timeoutMs: number,
  kind: "xml" | "html",
  redirects = 0,
): Promise<string> {
  const url = assertPublicUrl(rawUrl)
  await assertPublicHost(url.hostname)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: kind === "xml" ? "application/rss+xml, application/xml, text/xml" : "text/html,application/xhtml+xml",
      },
    })
    if (response.status >= 300 && response.status < 400) {
      if (redirects >= 3) throw new Error("redirects")
      const location = response.headers.get("location")
      if (!location) throw new Error("redirect")
      return fetchPublicText(new URL(location, url).toString(), maxBytes, timeoutMs, kind, redirects + 1)
    }
    if (!response.ok) throw new Error("status")
    const type = (response.headers.get("content-type") ?? "").toLowerCase()
    if (kind === "html" && !type.includes("html") && !type.includes("text/plain") && !type.includes("xml")) {
      throw new Error("type")
    }
    return await readLimited(response, maxBytes)
  } finally {
    clearTimeout(timer)
  }
}

function assertPublicUrl(rawUrl: string): URL {
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    throw new Error("url")
  }
  if (url.username || url.password) throw new Error("auth")
  if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error("scheme")
  if (url.port && url.port !== "443" && url.port !== "80") throw new Error("port")
  const host = url.hostname.toLowerCase().replace(/\.$/, "")
  if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) throw new Error("host")
  if (host === "metadata.google.internal" || host === "metadata.internal") throw new Error("host")
  if (isIP(host) && isPrivateAddress(host)) throw new Error("private")
  url.hostname = host
  url.hash = ""
  return url
}

async function assertPublicHost(hostname: string) {
  if (isIP(hostname)) {
    if (isPrivateAddress(hostname)) throw new Error("private")
    return
  }
  const records = await lookup(hostname, { all: true, verbatim: true })
  if (records.length === 0) throw new Error("dns")
  for (const record of records) {
    if (isPrivateAddress(record.address)) throw new Error("private")
  }
}

function isPrivateAddress(address: string): boolean {
  const bare = address.split("%")[0]?.toLowerCase() ?? ""
  if (bare.startsWith("::ffff:")) return isPrivateAddress(bare.slice(7))
  if (bare === "::1" || bare === "0:0:0:0:0:0:0:1") return true
  if (bare.startsWith("fc") || bare.startsWith("fd") || bare.startsWith("fe80") || bare.startsWith("fe9") || bare.startsWith("fea") || bare.startsWith("feb")) {
    return true
  }
  const parts = bare.split(".").map((part) => Number(part))
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false
  const [a, b] = parts
  if (a === 0 || a === 10 || a === 127) return true
  if (a === 169 && b === 254) return true
  if (a === 172 && b >= 16 && b <= 31) return true
  if (a === 192 && b === 168) return true
  if (a === 100 && b >= 64 && b <= 127) return true
  return false
}

async function readLimited(response: Response, maxBytes: number): Promise<string> {
  const reader = response.body?.getReader()
  if (!reader) return ""
  const chunks: Uint8Array[] = []
  let total = 0
  while (total < maxBytes) {
    const { done, value } = await reader.read()
    if (done || !value) break
    chunks.push(value)
    total += value.byteLength
  }
  await reader.cancel().catch(() => undefined)
  const out = new Uint8Array(Math.min(total, maxBytes))
  let offset = 0
  for (const chunk of chunks) {
    const take = Math.min(chunk.byteLength, out.length - offset)
    out.set(chunk.subarray(0, take), offset)
    offset += take
    if (offset >= out.length) break
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(out)
}

function parseFeed(xml: string, feed: NewsFeed): NewsStory[] {
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>|<entry\b[\s\S]*?<\/entry>/gi) ?? []
  const stories: NewsStory[] = []
  for (const block of blocks) {
    const title = textOf(block, ["title"])
    const url = linkOf(block)
    if (!title || !url.startsWith("http")) continue
    let parsed: URL
    try {
      parsed = assertPublicUrl(url)
    } catch {
      continue
    }
    const published = dateOf(block)
    const excerpt = excerptOf(block)
    stories.push({
      id: createHash("sha1").update(parsed.toString()).digest("hex").slice(0, 16),
      section: feed.section,
      source: feed.source,
      title,
      url: parsed.toString(),
      publishedAt: published,
      excerpt,
      image: imageOf(block),
    })
  }
  return stories.sort(byDate)
}

function textOf(block: string, names: string[]): string {
  for (const name of names) {
    const match = block.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"))
    if (!match) continue
    const text = plain(match[1] ?? "")
    if (text) return text
  }
  return ""
}

function linkOf(block: string): string {
  const plainLinks = [...block.matchAll(/<link\b[^>]*>([\s\S]*?)<\/link>/gi)]
  for (const match of plainLinks) {
    const value = plain(match[1] ?? "")
    if (value.startsWith("http")) return value
  }
  const hrefs = [...block.matchAll(/<link\b([^>]*?)\/?>/gi)]
  for (const match of hrefs) {
    const attrs = match[1] ?? ""
    if (/rel=["'](?:self|enclosure|replies)["']/i.test(attrs)) continue
    const href = attrs.match(/\bhref=["']([^"']+)["']/i)?.[1]
    if (href && href.startsWith("http")) return decode(href).trim()
  }
  const guid = plain(block.match(/<guid\b[^>]*>([\s\S]*?)<\/guid>/i)?.[1] ?? "")
  return guid.startsWith("http") ? guid : ""
}

function imageOf(block: string): string | null {
  const tags = [...block.matchAll(/<(?:media:content|media:thumbnail|enclosure)\b([^>]*)\/?>/gi)]
  for (const tag of tags) {
    const attrs = tag[1] ?? ""
    const type = attrs.match(/\btype=["']([^"']+)["']/i)?.[1] ?? ""
    if (type && !type.startsWith("image")) continue
    const raw = attrs.match(/\burl=["']([^"']+)["']/i)?.[1]
    const url = safeImage(raw)
    if (url) return url
  }
  const img = block.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1]
  return safeImage(img)
}

function safeImage(raw: string | undefined): string | null {
  if (!raw) return null
  const decoded = decode(raw).trim()
  if (!decoded.startsWith("http")) return null
  if (/\.(mp3|mp4|m4a|wav|pdf)(\?|$)/i.test(decoded)) return null
  try {
    return assertPublicUrl(decoded).toString()
  } catch {
    return null
  }
}

function dateOf(block: string): string | null {
  const raw = textOf(block, ["pubDate", "dc:date", "published", "updated", "date"])
  if (!raw) return null
  const time = Date.parse(raw)
  if (Number.isNaN(time)) return null
  return new Date(time).toISOString()
}

function excerptOf(block: string): string {
  const raw =
    block.match(/<description\b[^>]*>([\s\S]*?)<\/description>/i)?.[1] ??
    block.match(/<content:encoded\b[^>]*>([\s\S]*?)<\/content:encoded>/i)?.[1] ??
    block.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/i)?.[1] ??
    ""
  const text = plain(raw)
  if (text.length <= 280) return text
  const cut = text.slice(0, 280)
  const last = cut.lastIndexOf(" ")
  return `${(last > 160 ? cut.slice(0, last) : cut).trim()}…`
}

function extractParagraphs(html: string): string[] {
  const body = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<(nav|footer|header|aside|form|iframe|object|figure)\b[\s\S]*?<\/\1>/gi, " ")
  const article = body.match(/<article\b[\s\S]*?<\/article>/i)?.[0] ?? body.match(/<main\b[\s\S]*?<\/main>/i)?.[0] ?? body
  const paragraphs: string[] = []
  for (const match of article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const text = plain(match[1] ?? "")
    if (text.length < 70) continue
    if (/cookie|subscribe|newsletter|sign up|advertisement|all rights reserved/i.test(text) && text.length < 180) continue
    paragraphs.push(text)
    if (paragraphs.join(" ").length > 3500 || paragraphs.length >= 12) break
  }
  return paragraphs
}

function plain(value: string): string {
  return decode(value)
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function decode(value: string): string {
  const withoutCdata = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  return withoutCdata
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (match, digits: string) => fromCode(Number(digits), match))
    .replace(/&#x([0-9a-f]+);/gi, (match, hex: string) => fromCode(parseInt(hex, 16), match))
}

function fromCode(code: number, fallback: string): string {
  if (!Number.isFinite(code) || code < 32 || code > 0x10ffff) return fallback
  try {
    return String.fromCodePoint(code)
  } catch {
    return fallback
  }
}

function byDate(a: NewsStory, b: NewsStory): number {
  const left = a.publishedAt ? Date.parse(a.publishedAt) : 0
  const right = b.publishedAt ? Date.parse(b.publishedAt) : 0
  return right - left
}

function canon(rawUrl: string): string {
  const url = new URL(rawUrl)
  url.protocol = "https:"
  url.hostname = url.hostname.toLowerCase()
  url.hash = ""
  if (url.pathname.length > 1 && url.pathname.endsWith("/")) url.pathname = url.pathname.slice(0, -1)
  return url.toString()
}

function sameStoryUrl(left: string, right: string): boolean {
  try {
    return canon(left) === canon(right)
  } catch {
    return false
  }
}

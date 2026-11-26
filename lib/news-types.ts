import type { NewsSectionId } from "@/lib/news-feeds"

export type NewsStory = {
  id: string
  section: NewsSectionId
  source: string
  title: string
  url: string
  publishedAt: string | null
  excerpt: string
  image: string | null
}

export type NewsFeedStatus = {
  id: string
  source: string
  section: NewsSectionId
  ok: boolean
}

export type NewsPaper = {
  ok: boolean
  updatedAt: string
  stories: NewsStory[]
  feeds: NewsFeedStatus[]
}

export type NewsArticle = {
  ok: boolean
  title: string
  source: string
  url: string
  publishedAt: string | null
  excerpt: string
  paragraphs: string[]
  note: string
}

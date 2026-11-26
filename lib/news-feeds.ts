export type NewsSectionId = "local" | "us" | "world"

export type NewsFeed = {
  id: string
  section: NewsSectionId
  source: string
  url: string
}

export const NEWS_SECTIONS: { id: NewsSectionId; label: string; kicker: string }[] = [
  { id: "local", label: "Local", kicker: "Fort Lauderdale · Broward · South Florida" },
  { id: "us", label: "US", kicker: "National" },
  { id: "world", label: "World", kicker: "International" },
]

/**
 * Curated public feeds. Add a row to bring another paper into the desk.
 * Each URL was checked for a live RSS/Atom document. Drop a feed that starts
 * returning 403 or 404 rather than leaving a dead column.
 *
 * Later this list can move to a Supabase table with the same fields.
 */
export const NEWS_FEEDS: NewsFeed[] = [
  {
    id: "local10",
    section: "local",
    source: "Local 10",
    url: "https://www.local10.com/arc/outboundfeeds/rss/category/news/local/?outputType=xml",
  },
  {
    id: "nbc6",
    section: "local",
    source: "NBC 6",
    url: "https://www.nbcmiami.com/news/local/feed/",
  },
  {
    id: "wsvn",
    section: "local",
    source: "WSVN",
    url: "https://wsvn.com/feed/",
  },
  {
    id: "npr-news",
    section: "us",
    source: "NPR",
    url: "https://feeds.npr.org/1001/rss.xml",
  },
  {
    id: "pbs",
    section: "us",
    source: "PBS NewsHour",
    url: "https://www.pbs.org/newshour/feeds/rss/headlines",
  },
  {
    id: "cbs",
    section: "us",
    source: "CBS News",
    url: "https://www.cbsnews.com/latest/rss/main",
  },
  {
    id: "bbc-world",
    section: "world",
    source: "BBC World",
    url: "https://feeds.bbci.co.uk/news/world/rss.xml",
  },
  {
    id: "aljazeera",
    section: "world",
    source: "Al Jazeera",
    url: "https://www.aljazeera.com/xml/rss/all.xml",
  },
  {
    id: "npr-world",
    section: "world",
    source: "NPR World",
    url: "https://feeds.npr.org/1004/rss.xml",
  },
  {
    id: "dw",
    section: "world",
    source: "DW",
    url: "https://rss.dw.com/rdf/rss-en-all",
  },
]

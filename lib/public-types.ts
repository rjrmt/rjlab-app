export type PublicWeather = {
  ok: boolean
  fallback: boolean
  place: string
  observedAt: string | null
  tempF: number | null
  apparentF: number | null
  humidity: number | null
  windMph: number | null
  code: number | null
  summary: string
  highF: number | null
  lowF: number | null
  sunrise: string | null
  sunset: string | null
  isDay: boolean | null
}

export type Quake = {
  id: string
  mag: number
  place: string
  time: string
  lat: number
  lon: number
  depthKm: number
  url: string
}

export type PublicAlert = {
  id: string
  event: string
  severity: string
  headline: string
  ends: string | null
}

export type PublicHeadline = {
  id: string
  title: string
  source: string
  url: string
  publishedAt: string | null
  section: "local" | "us" | "world"
}

export type PublicHeadlines = {
  ok: boolean
  scope: "today" | "latest"
  updatedAt: string
  headlines: PublicHeadline[]
}

export type PublicPulse = {
  ok: boolean
  quakesFallback: boolean
  alertsFallback: boolean
  quakes: Quake[]
  alerts: PublicAlert[]
  updatedAt: string
}

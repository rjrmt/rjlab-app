import "server-only"

import { FORT_LAUDERDALE } from "@/lib/places"
import type { PublicAlert, PublicPulse, PublicWeather, Quake } from "@/lib/public-types"

const USER_AGENT = "RJLabCommandCenter/1.0 (https://rjlab.app; public-telemetry)"

type CacheEntry<T> = { expires: number; value: T }

const memory = new Map<string, CacheEntry<unknown>>()

export async function loadWeather(): Promise<PublicWeather> {
  return memo("weather", async () => {
    try {
      const url = new URL("https://api.open-meteo.com/v1/forecast")
      url.searchParams.set("latitude", String(FORT_LAUDERDALE.lat))
      url.searchParams.set("longitude", String(FORT_LAUDERDALE.lon))
      url.searchParams.set(
        "current",
        "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day",
      )
      url.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset")
      url.searchParams.set("timezone", "America/New_York")
      url.searchParams.set("temperature_unit", "fahrenheit")
      url.searchParams.set("wind_speed_unit", "mph")
      url.searchParams.set("forecast_days", "1")
      const payload = await getJson<OpenMeteo>(url)
      const current = payload.current
      const daily = payload.daily
      if (!current || typeof current.temperature_2m !== "number") return fallbackWeather()
      return {
        ok: true,
        fallback: false,
        place: FORT_LAUDERDALE.name,
        observedAt: current.time ?? null,
        tempF: round(current.temperature_2m),
        apparentF: typeof current.apparent_temperature === "number" ? round(current.apparent_temperature) : null,
        humidity: typeof current.relative_humidity_2m === "number" ? Math.round(current.relative_humidity_2m) : null,
        windMph: typeof current.wind_speed_10m === "number" ? round(current.wind_speed_10m) : null,
        code: typeof current.weather_code === "number" ? current.weather_code : null,
        summary: weatherSummary(current.weather_code),
        highF: firstNumber(daily?.temperature_2m_max),
        lowF: firstNumber(daily?.temperature_2m_min),
        sunrise: daily?.sunrise?.[0] ?? null,
        sunset: daily?.sunset?.[0] ?? null,
        isDay: typeof current.is_day === "number" ? current.is_day === 1 : null,
      }
    } catch {
      return fallbackWeather()
    }
  }, (weather) => (weather.ok ? 90_000 : 15_000))
}

export async function loadPulse(): Promise<PublicPulse> {
  return memo("pulse", async () => {
    const [quakes, alerts] = await Promise.all([loadQuakes(), loadAlerts()])
    return {
      ok: quakes.ok || alerts.ok,
      quakesFallback: !quakes.ok,
      alertsFallback: !alerts.ok,
      quakes: quakes.items,
      alerts: alerts.items,
      updatedAt: new Date().toISOString(),
    }
  }, (pulse) => (pulse.ok ? 90_000 : 15_000))
}

export function fallbackWeather(): PublicWeather {
  return {
    ok: false,
    fallback: true,
    place: FORT_LAUDERDALE.name,
    observedAt: null,
    tempF: null,
    apparentF: null,
    humidity: null,
    windMph: null,
    code: null,
    summary: "Conditions unavailable",
    highF: null,
    lowF: null,
    sunrise: null,
    sunset: null,
    isDay: null,
  }
}

async function loadQuakes(): Promise<{ ok: boolean; items: Quake[] }> {
  const feeds = [
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson",
    "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson",
  ]
  for (const endpoint of feeds) {
    try {
      const payload = await getJson<UsgsFeed>(endpoint)
      const items = (payload.features ?? [])
        .flatMap((feature) => {
          const mag = feature.properties?.mag
          const coords = feature.geometry?.coordinates
          if (typeof mag !== "number" || !coords || coords.length < 2) return []
          const lon = coords[0]
          const lat = coords[1]
          if (typeof lon !== "number" || typeof lat !== "number") return []
          const quake: Quake = {
            id: feature.id || `${lat},${lon},${feature.properties?.time ?? ""}`,
            mag: Math.round(mag * 10) / 10,
            place: feature.properties?.place || "Unnamed",
            time: new Date(feature.properties?.time ?? Date.now()).toISOString(),
            lat,
            lon,
            depthKm: typeof coords[2] === "number" ? Math.round(coords[2]) : 0,
            url: feature.properties?.url || "https://earthquake.usgs.gov/",
          }
          return [quake]
        })
        .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
        .slice(0, 30)
      if (items.length > 0 || endpoint.endsWith("week.geojson")) return { ok: true, items }
    } catch {
      continue
    }
  }
  return { ok: false, items: [] }
}

async function loadAlerts(): Promise<{ ok: boolean; items: PublicAlert[] }> {
  try {
    const url = `https://api.weather.gov/alerts/active?point=${FORT_LAUDERDALE.lat},${FORT_LAUDERDALE.lon}`
    const payload = await getJson<NwsFeed>(url)
    const rank: Record<string, number> = { Extreme: 0, Severe: 1, Moderate: 2, Minor: 3, Unknown: 4 }
    const items = (payload.features ?? [])
      .map((feature) => {
        const props = feature.properties ?? {}
        const alert: PublicAlert = {
          id: feature.id || props.headline || "alert",
          event: props.event || "Weather alert",
          severity: props.severity || "Unknown",
          headline: props.headline || props.event || "Active alert",
          ends: props.ends ?? null,
        }
        return alert
      })
      .sort((a, b) => (rank[a.severity] ?? 5) - (rank[b.severity] ?? 5))
      .slice(0, 4)
    return { ok: true, items }
  } catch {
    return { ok: false, items: [] }
  }
}

async function memo<T>(key: string, load: () => Promise<T>, ttl: (value: T) => number): Promise<T> {
  const hit = memory.get(key) as CacheEntry<T> | undefined
  if (hit && hit.expires > Date.now()) return hit.value
  const value = await load()
  memory.set(key, { expires: Date.now() + ttl(value), value })
  return value
}

async function getJson<T>(url: string | URL): Promise<T> {
  const response = await fetch(url, {
    cache: "no-store",
    headers: {
      accept: "application/geo+json, application/json",
      "user-agent": USER_AGENT,
    },
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return (await response.json()) as T
}

function weatherSummary(code: number | undefined): string {
  const table: Record<number, string> = {
    0: "Clear",
    1: "Mostly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    80: "Rain showers",
    81: "Heavy rain showers",
    82: "Violent rain showers",
    95: "Thunderstorm",
    96: "Thunderstorm, hail",
    99: "Thunderstorm, heavy hail",
  }
  if (typeof code !== "number") return "Conditions updating"
  return table[code] ?? "Conditions updating"
}

function round(value: number): number {
  return Math.round(value * 10) / 10
}

function firstNumber(values: number[] | undefined): number | null {
  const value = values?.[0]
  return typeof value === "number" ? round(value) : null
}

type OpenMeteo = {
  current?: {
    time?: string
    temperature_2m?: number
    apparent_temperature?: number
    relative_humidity_2m?: number
    weather_code?: number
    wind_speed_10m?: number
    is_day?: number
  }
  daily?: {
    temperature_2m_max?: number[]
    temperature_2m_min?: number[]
    sunrise?: string[]
    sunset?: string[]
  }
}

type UsgsFeed = {
  features?: Array<{
    id?: string
    properties?: { mag?: number | null; place?: string | null; time?: number; url?: string }
    geometry?: { coordinates?: number[] }
  }>
}

type NwsFeed = {
  features?: Array<{
    id?: string
    properties?: {
      event?: string
      severity?: string
      headline?: string
      ends?: string | null
    }
  }>
}

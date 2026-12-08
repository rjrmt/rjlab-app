"use client"

import { useCallback, useEffect, useState } from "react"

import { useNow } from "@/components/use-now"
import type { PublicHeadlines, PublicWeather } from "@/lib/public-types"

const ZONE = "America/New_York"

export function LiveStrip() {
  const now = useNow()
  const [weather, setWeather] = useState<PublicWeather | null>(null)
  const [paper, setPaper] = useState<PublicHeadlines | null>(null)
  const [weatherDown, setWeatherDown] = useState(false)
  const [paperDown, setPaperDown] = useState(false)

  const load = useCallback((signal: AbortSignal) => {
    void loadJson<PublicWeather>("/api/public/weather", signal).then(
      (next) => {
        if (signal.aborted) return
        setWeather(next)
        setWeatherDown(false)
      },
      () => {
        if (!signal.aborted) setWeatherDown(true)
      },
    )
    void loadJson<PublicHeadlines>("/api/public/headlines", signal).then(
      (next) => {
        if (signal.aborted) return
        setPaper(next && Array.isArray(next.headlines) ? next : null)
        setPaperDown(false)
      },
      () => {
        if (!signal.aborted) setPaperDown(true)
      },
    )
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    const id = window.setInterval(() => {
      if (controller.signal.aborted) return
      load(controller.signal)
    }, 5 * 60 * 1000)
    return () => {
      controller.abort()
      window.clearInterval(id)
    }
  }, [load])

  function retry() {
    const controller = new AbortController()
    load(controller.signal)
  }

  const clock = now
    ? new Intl.DateTimeFormat("en-US", {
        timeZone: ZONE,
        hour: "numeric",
        minute: "2-digit",
      }).format(now)
    : "—"
  const clockLabel = now
    ? new Intl.DateTimeFormat("en-US", {
        timeZone: ZONE,
        weekday: "long",
        month: "long",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      }).format(now)
    : "Fort Lauderdale local time"

  const sky = weather?.ok ? weather.summary : weatherDown || weather?.fallback ? "Weather is offline" : "Checking the sky"
  const temp = weather?.ok && weather.tempF != null ? `${Math.round(weather.tempF)}°` : "—"
  const range =
    weather?.ok && weather.highF != null && weather.lowF != null
      ? `H ${Math.round(weather.highF)}°  L ${Math.round(weather.lowF)}°`
      : null

  return (
    <section aria-label="Fort Lauderdale right now" className="rounded-[28px] bg-white p-4 shadow-[0_10px_30px_rgba(0,0,0,0.05)] md:p-5">
      <div className="grid gap-4 md:grid-cols-[minmax(200px,240px)_1fr] md:gap-6">
        <div className="rounded-[22px] bg-[#f5f5f7] p-4">
          <p className="text-[13px] font-medium text-[#0071e3]">Fort Lauderdale</p>
          <p className="nums mt-2 text-[48px] leading-none font-semibold tracking-[-0.04em] text-[#1d1d1f]">{temp}</p>
          <p className="mt-2 text-[15px] text-[#1d1d1f]">{sky}</p>
          {range ? <p className="nums mt-1 text-[13px] text-[#3a3a3c]">{range}</p> : null}
          {weather?.ok && weather.windMph != null ? (
            <p className="nums text-[13px] text-[#3a3a3c]">Wind {Math.round(weather.windMph)} mph</p>
          ) : null}
          <p className="nums mt-4 text-[22px] font-semibold tracking-tight text-[#1d1d1f]">
            <time dateTime={now?.toISOString()} aria-label={clockLabel}>
              {clock}
            </time>
          </p>
          <p className="text-[12px] text-[#3a3a3c]">Eastern time</p>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[13px] font-medium text-[#3a3a3c]">
              {paper?.scope === "latest" ? "Latest headlines" : "Today’s headlines"}
            </h2>
            {weatherDown || paperDown ? (
              <button
                type="button"
                onClick={retry}
                className="rounded-full px-3 py-2 text-[13px] font-medium text-[#0071e3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
              >
                Retry
              </button>
            ) : null}
          </div>
          {paperDown ? (
            <p className="mt-3 text-[15px] leading-6 text-[#1d1d1f]" role="status">
              Headlines are offline. The clock above still keeps Fort Lauderdale time.
            </p>
          ) : null}
          {!paperDown && !paper ? (
            <ul className="mt-2 grid gap-3" aria-hidden>
              {[0, 1, 2].map((row) => (
                <li key={row} className="h-12 animate-pulse rounded-xl bg-[#f5f5f7]" />
              ))}
            </ul>
          ) : null}
          {paper && paper.headlines.length === 0 ? (
            <p className="mt-3 text-[15px] leading-6 text-[#1d1d1f]" role="status">
              The wire is quiet right now.
            </p>
          ) : null}
          {paper && paper.headlines.length > 0 ? (
            <ul className="mt-1 divide-y divide-black/8">
              {paper.headlines.map((story) => (
                <li key={story.id}>
                  <a
                    href={story.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group grid grid-cols-[5.5rem_1fr] gap-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
                  >
                    <span className="pt-0.5 text-[12px] font-medium text-[#004f9e]">{story.source}</span>
                    <span className="text-[16px] leading-snug font-medium tracking-[-0.01em] text-[#1d1d1f] group-hover:text-[#0071e3]">
                      {story.title}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}

async function loadJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { cache: "no-store", signal })
  if (!response.ok) throw new Error(url)
  return (await response.json()) as T
}

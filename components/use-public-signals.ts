"use client"

import { useEffect, useState } from "react"

import type { PublicPulse, PublicWeather } from "@/lib/public-types"

export function usePublicSignals() {
  const [weather, setWeather] = useState<PublicWeather | null>(null)
  const [pulse, setPulse] = useState<PublicPulse | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    let cancel = false

    async function load() {
      try {
        const [weatherResponse, pulseResponse] = await Promise.all([
          fetch("/api/public/weather", { cache: "no-store" }),
          fetch("/api/public/pulse", { cache: "no-store" }),
        ])
        if (!weatherResponse.ok || !pulseResponse.ok) throw new Error("public feed")
        const [nextWeather, nextPulse] = (await Promise.all([
          weatherResponse.json(),
          pulseResponse.json(),
        ])) as [PublicWeather, PublicPulse]
        if (cancel) return
        setWeather(nextWeather)
        setPulse(nextPulse)
        setError(false)
      } catch {
        if (!cancel) setError(true)
      }
    }

    void load()
    const id = window.setInterval(() => void load(), 60_000)
    return () => {
      cancel = true
      window.clearInterval(id)
    }
  }, [])

  return { weather, pulse, error }
}

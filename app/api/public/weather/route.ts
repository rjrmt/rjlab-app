import { NextResponse } from "next/server"

import { fallbackWeather, loadWeather } from "@/lib/public-feeds"

export async function GET() {
  try {
    const weather = await loadWeather()
    return NextResponse.json(weather, {
      headers: { "Cache-Control": weather.ok ? "public, max-age=60" : "public, max-age=15" },
    })
  } catch {
    return NextResponse.json(fallbackWeather(), {
      headers: { "Cache-Control": "public, max-age=15" },
    })
  }
}

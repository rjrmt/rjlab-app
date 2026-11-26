"use client"

import Link from "next/link"
import { Lock } from "lucide-react"

import { GamesShowcase } from "@/components/games/games-showcase"
import { HudFrame, Kicker, StatusDot } from "@/components/hud-frame"
import { TelemetryMap } from "@/components/public/telemetry-map"
import { buttonVariants } from "@/components/ui/button"
import { useNow } from "@/components/use-now"
import { usePublicSignals } from "@/components/use-public-signals"
import type { LabGame } from "@/lib/games"
import type { PublicAlert, PublicWeather, Quake } from "@/lib/public-types"
import { formatClock, formatDay } from "@/lib/time"
import { cn } from "@/lib/utils"

export function FrontPage({ games }: { games: LabGame[] }) {
  const now = useNow()
  const { weather, pulse, error } = usePublicSignals()
  const quakes = pulse?.quakes ?? []
  const alerts = pulse?.alerts ?? []
  const ticker = tickerItems(weather, alerts, quakes)

  return (
    <div className="telemetry-grid flex min-h-dvh flex-col text-foreground">
      <header className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 border-b border-cyan-200/15 px-3 py-2 md:grid-cols-[auto_1fr_auto] md:px-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center border border-cyan-200/40">
            <span className="size-2 rounded-full bg-amber-300" />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-[0.22em]">RJ LAB</p>
            <p className="font-mono text-[10px] tracking-[0.18em] text-cyan-100/50">FORT LAUDERDALE</p>
          </div>
        </div>
        <div className="col-span-2 flex items-center justify-center gap-5 font-mono tabular-nums md:col-span-1">
          <ClockFace label="UTC" value={now ? formatClock(now, "UTC") : "--:--:--"} />
          <ClockFace label="ET" value={now ? formatClock(now, "America/New_York") : "--:--:--"} />
          <span className="hidden text-[10px] tracking-[0.16em] text-cyan-100/45 lg:inline">
            {now ? formatDay(now, "America/New_York") : ""}
          </span>
        </div>
        <div className="flex items-center justify-end gap-2">
          <Pill live={Boolean(weather?.ok)} label="WX" />
          <Pill live={Boolean(pulse && !pulse.quakesFallback)} label="SEISMIC" />
          <Link href="/portal" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-3")}>
            <Lock className="size-3.5" />
            RJ Portal
          </Link>
        </div>
      </header>

      <main className="grid flex-1 gap-3 p-3 lg:min-h-0 lg:grid-cols-12">
        <div className="grid content-start gap-3 lg:col-span-3 lg:min-h-0 lg:overflow-auto">
          <WeatherCard weather={weather} error={error} />
          <GamesShowcase games={games} />
          <IdentityCard />
        </div>
        <HudFrame className="min-h-[420px] lg:col-span-6 lg:min-h-0">
          <div className="flex items-center justify-between px-3 py-2">
            <Kicker>World pulse</Kicker>
            <span className="font-mono text-[10px] tracking-[0.16em] text-cyan-100/50">
              {quakes.length} M4.5+
            </span>
          </div>
          <div className="min-h-0 flex-1">
            <TelemetryMap quakes={quakes} />
          </div>
        </HudFrame>
        <div className="grid content-start gap-3 lg:col-span-3 lg:min-h-0 lg:overflow-auto">
          <QuakeList quakes={quakes} fallback={Boolean(pulse?.quakesFallback || error)} />
          <AlertList alerts={alerts} fallback={Boolean(pulse?.alertsFallback || error)} />
        </div>
      </main>

      <footer className="overflow-hidden border-t border-cyan-200/15 py-2">
        <div className="ticker-track font-mono text-[11px] tracking-wide text-cyan-50/70">
          <span className="px-4">{ticker}</span>
          <span className="px-4" aria-hidden>
            {ticker}
          </span>
        </div>
      </footer>
    </div>
  )
}

function ClockFace({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="text-[10px] tracking-[0.22em] text-cyan-100/45">{label}</p>
      <p className="text-lg leading-none md:text-xl">{value}</p>
    </div>
  )
}

function Pill({ live, label }: { live: boolean; label: string }) {
  return (
    <span className="hidden items-center gap-1.5 border border-cyan-200/15 px-2 py-1 font-mono text-[10px] tracking-[0.16em] sm:inline-flex">
      <StatusDot live={live} />
      {label}
    </span>
  )
}

function WeatherCard({ weather, error }: { weather: PublicWeather | null; error: boolean }) {
  return (
    <HudFrame className="p-3">
      <div className="flex items-center justify-between">
        <Kicker>Fort Lauderdale</Kicker>
        <StatusDot live={Boolean(weather?.ok)} />
      </div>
      {!weather && !error ? <div className="mt-3 h-16 animate-pulse bg-cyan-100/10" /> : null}
      {weather?.ok ? (
        <>
          <p className="mt-2 font-mono text-4xl tabular-nums">{Math.round(weather.tempF ?? 0)}°</p>
          <p className="text-sm text-cyan-50/80">{weather.summary}</p>
          <dl className="mt-3 grid grid-cols-2 gap-y-1 font-mono text-[11px] text-cyan-50/60">
            <dt>Feels</dt>
            <dd className="text-right">{weather.apparentF ?? "—"}°</dd>
            <dt>Humidity</dt>
            <dd className="text-right">{weather.humidity ?? "—"}%</dd>
            <dt>Wind</dt>
            <dd className="text-right">{weather.windMph ?? "—"} mph</dd>
            <dt>Range</dt>
            <dd className="text-right">
              {weather.lowF ?? "—"}° / {weather.highF ?? "—"}°
            </dd>
          </dl>
          <p className="mt-3 font-mono text-[10px] tracking-wide text-cyan-100/40">Open-Meteo · ET</p>
        </>
      ) : null}
      {weather && !weather.ok ? (
        <p className="mt-3 text-sm text-amber-100/80">Open-Meteo is quiet. Clocks and the map stay up.</p>
      ) : null}
      {error && !weather ? <p className="mt-3 text-sm text-amber-100/80">Weather link dropped.</p> : null}
    </HudFrame>
  )
}

function IdentityCard() {
  return (
    <HudFrame className="p-3">
      <Kicker>Public desk</Kicker>
      <h2 className="mt-1 text-sm font-medium">RJ LAB · Fort Lauderdale, FL</h2>
      <p className="mt-1 text-sm text-cyan-50/70">Projects & Operations Leader</p>
      <div className="mt-3 flex gap-2">
        <a
          className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}
          href="https://www.linkedin.com/in/rjrmt/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <a
          className={cn(buttonVariants({ variant: "outline" }), "h-9 px-3")}
          href="https://x.com/RamautarRj"
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
      </div>
      <p className="mt-3 text-xs leading-5 text-cyan-50/45">
        Public telemetry. The command center stays behind the lock.
      </p>
    </HudFrame>
  )
}

function QuakeList({ quakes, fallback }: { quakes: Quake[]; fallback: boolean }) {
  return (
    <HudFrame className="p-3">
      <Kicker>Seismic</Kicker>
      <h2 className="text-sm font-medium">USGS real-time</h2>
      {fallback ? <p className="mt-2 text-sm text-amber-100/80">Seismic feed is quiet.</p> : null}
      {!fallback && quakes.length === 0 ? (
        <p className="mt-2 text-sm text-cyan-50/60">No M4.5+ events in the current window.</p>
      ) : null}
      <ul className="mt-2 grid gap-2">
        {quakes.slice(0, 6).map((quake) => (
          <li key={quake.id} className="border-b border-white/6 pb-2">
            <a href={quake.url} target="_blank" rel="noopener noreferrer" className="block hover:text-cyan-100">
              <span className="font-mono text-amber-200">M{quake.mag.toFixed(1)}</span>{" "}
              <span className="text-sm">{quake.place}</span>
            </a>
          </li>
        ))}
      </ul>
    </HudFrame>
  )
}

function AlertList({ alerts, fallback }: { alerts: PublicAlert[]; fallback: boolean }) {
  return (
    <HudFrame className="p-3">
      <Kicker tone="amber">South Florida</Kicker>
      <h2 className="text-sm font-medium">NWS alerts</h2>
      {fallback ? <p className="mt-2 text-sm text-amber-100/80">Alert feed is quiet.</p> : null}
      {!fallback && alerts.length === 0 ? (
        <p className="mt-2 text-sm text-cyan-50/60">No active alerts on the Fort Lauderdale point.</p>
      ) : null}
      <ul className="mt-2 grid gap-2">
        {alerts.map((alert) => (
          <li key={alert.id}>
            <p className="font-mono text-[10px] tracking-[0.14em] text-amber-200/80 uppercase">{alert.severity}</p>
            <p className="text-sm leading-5">{alert.headline}</p>
          </li>
        ))}
      </ul>
    </HudFrame>
  )
}

function tickerItems(weather: PublicWeather | null, alerts: PublicAlert[], quakes: Quake[]): string {
  const parts = [
    weather?.ok ? `${weather.place} ${weather.summary} ${Math.round(weather.tempF ?? 0)}°F` : "Weather link standing by",
    ...alerts.map((alert) => alert.headline),
    ...quakes.slice(0, 3).map((quake) => `M${quake.mag.toFixed(1)} ${quake.place}`),
    "RJ Lab · Fort Lauderdale",
    "Laly Live armed",
  ]
  return parts.join("     ·     ")
}

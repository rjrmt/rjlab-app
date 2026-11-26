"use client"

import Link from "next/link"

import { GamesShowcase } from "@/components/games/games-showcase"
import { HudFrame, Kicker, StatusDot } from "@/components/hud-frame"
import { PublicShell } from "@/components/shell/public-shell"
import { TelemetryGlobe } from "@/components/spatial/telemetry-globe"
import { buttonVariants } from "@/components/ui/button"
import { usePublicSignals } from "@/components/use-public-signals"
import type { LabGame } from "@/lib/games"
import type { PublicAlert, PublicWeather, Quake } from "@/lib/public-types"
import { cn } from "@/lib/utils"

export function FrontPage({ games }: { games: LabGame[] }) {
  const { weather, pulse, error } = usePublicSignals()
  const quakes = pulse?.quakes ?? []
  const alerts = pulse?.alerts ?? []
  const ticker = tickerItems(weather, alerts, quakes)

  return (
    <PublicShell>
      <main className="grid gap-4 lg:grid-cols-12">
        <div className="order-2 grid content-start gap-4 lg:order-1 lg:col-span-3">
          <WeatherCard weather={weather} error={error} />
          <IdentityCard />
        </div>
        <HudFrame className="order-1 min-h-[420px] p-4 lg:order-2 lg:col-span-6 lg:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <Kicker>World pulse</Kicker>
              <h1 className="mt-1 text-lg font-medium tracking-tight">Fort Lauderdale telemetry</h1>
            </div>
            <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-cyan-100/55">
              <StatusDot live={Boolean(pulse && !pulse.quakesFallback)} />
              {quakes.length} M4.5+
            </span>
          </div>
          <TelemetryGlobe quakes={quakes} />
        </HudFrame>
        <div className="order-3 grid content-start gap-4 lg:col-span-3">
          <QuakeList quakes={quakes} fallback={Boolean(pulse?.quakesFallback || error)} />
          <AlertList alerts={alerts} fallback={Boolean(pulse?.alertsFallback || error)} />
        </div>
        <div className="order-4 lg:col-span-12">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] tracking-[0.28em] text-amber-200/80">ARCADE</p>
              <h2 className="text-lg font-medium">Featured games</h2>
            </div>
            <Link href="/games" className={cn(buttonVariants({ variant: "outline" }), "h-11 px-4")}>
              Games hub
            </Link>
          </div>
          <GamesShowcase games={games} />
        </div>
      </main>
      <footer className="mt-4 overflow-hidden rounded-full border border-white/10 py-2">
        <div className="ticker-track font-mono text-[11px] tracking-wide text-cyan-50/70">
          <span className="px-4">{ticker}</span>
          <span className="px-4" aria-hidden>
            {ticker}
          </span>
        </div>
      </footer>
    </PublicShell>
  )
}

function WeatherCard({ weather, error }: { weather: PublicWeather | null; error: boolean }) {
  return (
    <HudFrame className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <Kicker>Fort Lauderdale</Kicker>
        <StatusDot live={Boolean(weather?.ok)} />
      </div>
      {!weather && !error ? <div className="mt-4 h-16 animate-pulse rounded-2xl bg-cyan-100/10" /> : null}
      {weather?.ok ? (
        <>
          <p className="nums mt-3 font-mono text-5xl">{Math.round(weather.tempF ?? 0)}°</p>
          <p className="mt-1 text-sm text-cyan-50/80">{weather.summary}</p>
          <dl className="mt-4 grid grid-cols-2 gap-y-1.5 font-mono text-[11px] text-cyan-50/60">
            <dt>Feels</dt>
            <dd className="nums text-right">{weather.apparentF ?? "—"}°</dd>
            <dt>Humidity</dt>
            <dd className="nums text-right">{weather.humidity ?? "—"}%</dd>
            <dt>Wind</dt>
            <dd className="nums text-right">{weather.windMph ?? "—"} mph</dd>
            <dt>Range</dt>
            <dd className="nums text-right">
              {weather.lowF ?? "—"}° / {weather.highF ?? "—"}°
            </dd>
          </dl>
          <p className="mt-4 font-mono text-[10px] tracking-wide text-cyan-100/40">Open-Meteo · ET</p>
        </>
      ) : null}
      {weather && !weather.ok ? (
        <p className="mt-4 text-sm text-amber-100/80">Open-Meteo is quiet. Clocks and the globe stay up.</p>
      ) : null}
      {error && !weather ? <p className="mt-4 text-sm text-amber-100/80">Weather link dropped.</p> : null}
    </HudFrame>
  )
}

function IdentityCard() {
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker>Public desk</Kicker>
      <h2 className="mt-2 text-base font-medium">RJ LAB · Fort Lauderdale, FL</h2>
      <p className="mt-1 text-sm text-cyan-50/70">Projects & Operations Leader</p>
      <div className="mt-4 flex gap-2">
        <a
          className={cn(buttonVariants({ variant: "outline" }), "h-11 px-4")}
          href="https://www.linkedin.com/in/rjrmt/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn
        </a>
        <a
          className={cn(buttonVariants({ variant: "outline" }), "h-11 px-4")}
          href="https://x.com/RamautarRj"
          target="_blank"
          rel="noopener noreferrer"
        >
          X
        </a>
      </div>
      <p className="mt-4 text-xs leading-5 text-cyan-50/50">
        Public telemetry. The command center stays behind the lock.
      </p>
    </HudFrame>
  )
}

function QuakeList({ quakes, fallback }: { quakes: Quake[]; fallback: boolean }) {
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker>Seismic</Kicker>
      <h2 className="mt-1 text-sm font-medium">USGS real-time</h2>
      {fallback ? <p className="mt-3 text-sm text-amber-100/80">Seismic feed is quiet.</p> : null}
      {!fallback && quakes.length === 0 ? (
        <p className="mt-3 text-sm text-cyan-50/60">No M4.5+ events in the current window.</p>
      ) : null}
      <ul className="mt-3 grid gap-2">
        {quakes.slice(0, 6).map((quake) => (
          <li key={quake.id} className="border-b border-white/8 pb-2">
            <a href={quake.url} target="_blank" rel="noopener noreferrer" className="block hover:text-cyan-100">
              <span className="nums font-mono text-amber-200">M{quake.mag.toFixed(1)}</span>{" "}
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
    <HudFrame className="p-5 sm:p-6">
      <Kicker tone="amber">South Florida</Kicker>
      <h2 className="mt-1 text-sm font-medium">NWS alerts</h2>
      {fallback ? <p className="mt-3 text-sm text-amber-100/80">Alert feed is quiet.</p> : null}
      {!fallback && alerts.length === 0 ? (
        <p className="mt-3 text-sm text-cyan-50/60">No active alerts on the Fort Lauderdale point.</p>
      ) : null}
      <ul className="mt-3 grid gap-3">
        {alerts.map((alert) => (
          <li key={alert.id}>
            <p className="font-mono text-[10px] tracking-[0.14em] text-amber-200/80 uppercase">{alert.severity}</p>
            <p className="text-sm leading-6">{alert.headline}</p>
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

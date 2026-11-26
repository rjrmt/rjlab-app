"use client"

import Link from "next/link"
import { Lock } from "lucide-react"

import { HudFrame } from "@/components/hud-frame"
import { PublicShell } from "@/components/shell/public-shell"
import { useNow } from "@/components/use-now"
import { usePublicSignals } from "@/components/use-public-signals"
import { ZoneClocks } from "@/components/zone-clocks"
import { buttonVariants } from "@/components/ui/button"
import type { LabGame } from "@/lib/games"
import { greetingFor } from "@/lib/time"
import { cn } from "@/lib/utils"

export function FrontPage({ games }: { games: LabGame[] }) {
  const now = useNow()
  const { weather, error } = usePublicSignals()
  const clock = now ?? new Date()

  return (
    <PublicShell>
      <main className="grid gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-white/50">{greetingFor(clock)}</p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight">RJ Lab</h1>
            <p className="mt-2 max-w-md text-sm leading-6 text-white/60">
              Projects and operations in Fort Lauderdale. The private desk stays behind the lock.
            </p>
          </div>
          <Link href="/portal" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F4EDE4] px-5 text-sm font-medium text-[#121218] lg:hidden">
            <Lock className="size-4" />
            RJ Portal
          </Link>
        </header>

        <ZoneClocks now={now} />

        <div className="grid gap-3 lg:grid-cols-2">
          <HudFrame className="p-6">
            <p className="text-sm text-white/45">Fort Lauderdale</p>
            {!weather && !error ? <div className="mt-4 h-16 animate-pulse rounded-2xl bg-white/8" /> : null}
            {weather?.ok ? (
              <>
                <p className="nums mt-2 text-5xl font-semibold">{Math.round(weather.tempF ?? 0)}°</p>
                <p className="mt-1 text-sm text-white/70">{weather.summary}</p>
                <p className="mt-4 text-sm text-white/45">
                  Feels {weather.apparentF ?? "—"}° · {weather.humidity ?? "—"}% humidity · {weather.windMph ?? "—"} mph
                </p>
              </>
            ) : null}
            {weather && !weather.ok ? <p className="mt-4 text-sm text-[#FFD7A1]">Weather is quiet. The clocks stay up.</p> : null}
            {error && !weather ? <p className="mt-4 text-sm text-[#FFD7A1]">Weather link dropped.</p> : null}
          </HudFrame>
          <HudFrame className="p-6">
            <p className="text-sm text-white/45">RJ</p>
            <h2 className="mt-2 text-xl font-semibold">Projects & Operations Leader</h2>
            <p className="mt-2 text-sm leading-6 text-white/60">Fort Lauderdale, Florida.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-4")} href="https://www.linkedin.com/in/rjrmt/" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-4")} href="https://x.com/RamautarRj" target="_blank" rel="noopener noreferrer">
                X
              </a>
              <Link href="/games" className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full px-4")}>
                Games
              </Link>
            </div>
          </HudFrame>
        </div>

        <section className="grid gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white/70">Games</h2>
            <Link href="/games" className="text-xs text-white/45">Open the hub</Link>
          </div>
          {games.length === 0 ? <p className="text-sm text-white/55">No public games are listed.</p> : null}
          {games.map((game) => (
            <HudFrame key={game.id} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{game.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-white/60">{game.summary}</p>
                </div>
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-xs capitalize text-white/70">{game.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {game.launches.map((launch) => (
                  <a
                    key={launch.id}
                    href={launch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ variant: launch.id === "play" ? "default" : "outline" }), "h-11 rounded-full px-4")}
                  >
                    {launch.label}
                  </a>
                ))}
              </div>
            </HudFrame>
          ))}
        </section>
      </main>
    </PublicShell>
  )
}

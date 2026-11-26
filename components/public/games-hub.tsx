"use client"

import { HudFrame, Kicker, StatusDot } from "@/components/hud-frame"
import { PublicShell } from "@/components/shell/public-shell"
import { SpatialStage } from "@/components/spatial/flow-deck"
import { buttonVariants } from "@/components/ui/button"
import type { LabGame } from "@/lib/games"
import { cn } from "@/lib/utils"

export function GamesHub({ games }: { games: LabGame[] }) {
  return (
    <PublicShell>
      <SpatialStage>
        <div className="mx-auto grid max-w-3xl gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.28em] text-amber-200/80">PUBLIC ARCADE</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">Games</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-cyan-50/70">
              RJ Lab web games. Laly Live is the room-scale board. The next title is one object in lib/games.ts.
            </p>
          </div>
          {games.length === 0 ? (
            <HudFrame className="p-6">
              <p className="text-sm text-cyan-50/70">No public games are listed.</p>
            </HudFrame>
          ) : (
            games.map((game) => <GameFeature key={game.id} game={game} />)
          )}
          <HudFrame className="border-dashed p-6">
            <Kicker>Catalog</Kicker>
            <h2 className="mt-2 text-base font-medium">Room for the next game</h2>
            <p className="mt-2 text-sm leading-6 text-cyan-50/65">
              Append a game in <span className="font-mono text-cyan-100">lib/games.ts</span> with{" "}
              <span className="font-mono text-cyan-100">public: true</span>. It shows here and on the front desk.
              Set <span className="font-mono text-cyan-100">LALY_LIVE_URL</span> when live.rjlab.app is attached.
            </p>
          </HudFrame>
        </div>
      </SpatialStage>
    </PublicShell>
  )
}

function GameFeature({ game }: { game: LabGame }) {
  return (
    <HudFrame className="p-6 sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <Kicker tone="amber">Live room</Kicker>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{game.title}</h2>
        </div>
        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-cyan-100/70 uppercase">
          <StatusDot live={game.status === "live"} />
          {game.status}
        </span>
      </div>
      <p className="mt-3 max-w-xl text-sm leading-6 text-cyan-50/75">{game.summary}</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-3">
        {game.launches.map((launch) => (
          <a
            key={launch.id}
            href={launch.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: launch.id === "play" ? "default" : "outline" }),
              "h-12",
            )}
          >
            {launch.label}
          </a>
        ))}
      </div>
      <p className="mt-4 font-mono text-[11px] tracking-wide text-cyan-50/45">
        {hostOf(game.href)}
        {game.mirror ? `  ·  also ${hostOf(game.mirror)}` : ""}
      </p>
    </HudFrame>
  )
}

function hostOf(href: string): string {
  try {
    return new URL(href).host
  } catch {
    return href
  }
}

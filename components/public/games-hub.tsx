"use client"

import { PhotoCard } from "@/components/visual/photo-card"
import { ART } from "@/lib/art"
import { HudFrame, Kicker, StatusDot } from "@/components/hud-frame"
import { PublicShell } from "@/components/shell/public-shell"
import { buttonVariants } from "@/components/ui/button"
import type { LabGame } from "@/lib/games"
import { cn } from "@/lib/utils"

export function GamesHub({ games }: { games: LabGame[] }) {
  return (
    <PublicShell>
        <div className="mx-auto grid max-w-3xl gap-4">
          <PhotoCard
            src={ART.arcade}
            alt="Stage lights and confetti over a crowd"
            eyebrow="Public arcade"
            title="Laly Live"
            detail="A phone is the buzzer. The TV board and the host console stay with the room."
            aspect="aspect-[16/7]"
          />
          <div>
            <h1 className="text-3xl font-semibold tracking-[-0.03em]">Games</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#6e6e73]">
              RJ Lab web games. Laly Live is the room-scale board. The next title is one object in lib/games.ts.
            </p>
          </div>
          {games.length === 0 ? (
            <HudFrame className="p-6">
              <p className="text-sm text-[#6e6e73]">No public games are listed.</p>
            </HudFrame>
          ) : (
            games.map((game) => <GameFeature key={game.id} game={game} />)
          )}
          <HudFrame className="border-dashed p-6">
            <Kicker>Catalog</Kicker>
            <h2 className="mt-2 text-base font-medium">Room for the next game</h2>
            <p className="mt-2 text-sm leading-6 text-[#6e6e73]">
              Append a game in <span className="font-mono text-[#6e6e73]">lib/games.ts</span> with{" "}
              <span className="font-mono text-[#6e6e73]">public: true</span>. It shows here and on the front desk.
              Set <span className="font-mono text-[#6e6e73]">LALY_LIVE_URL</span> when live.rjlab.app is attached.
            </p>
          </HudFrame>
        </div>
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
        <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-[#6e6e73] uppercase">
          <StatusDot live={game.status === "live"} />
          {game.status}
        </span>
      </div>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#6e6e73]">{game.summary}</p>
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
      <p className="mt-4 font-mono text-[11px] tracking-wide text-[#86868b]">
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

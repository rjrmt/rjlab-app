"use client"

import Link from "next/link"

import { GamesLauncher } from "@/components/games/games-launcher"
import { usePortal } from "@/components/portal/portal-provider"
import { NewsPreview } from "@/components/portal/newspaper"
import { LalyTile, PriorityBoard, SavingsTile, ScheduleBoard, WeatherBanner } from "@/components/portal/tiles"
import { FlowDeck } from "@/components/spatial/flow-deck"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export function PortalOverview() {
  const portal = usePortal()
  const { state, privacy, games, weather, pulse, mutate } = portal

  return (
    <div className="mx-auto grid max-w-6xl gap-6">
      <FlowDeck
        cards={[
          {
            id: "paper",
            label: "Paper",
            node: <NewsPreview />,
          },
          {
            id: "briefing",
            label: "Brief",
            node: (
              <PriorityBoard
                items={state.priorities}
                privacy={privacy}
                onToggle={(id) => void mutate({ action: "toggle-priority", id })}
              />
            ),
          },
          {
            id: "ops",
            label: "Ops",
            node: <LalyTile items={state.activations} privacy={privacy} />,
          },
          {
            id: "savings",
            label: "Runway",
            node: <SavingsTile savings={state.savings} privacy={privacy} />,
          },
          {
            id: "launch",
            label: "Launch",
            node: (
              <GamesLauncher
                games={games}
                pinned={state.pinnedGames}
                privacy={privacy}
                onAdd={(input) => mutate({ action: "add-game", ...input })}
                onRemove={(id) => mutate({ action: "remove-game", id })}
              />
            ),
          },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ScheduleBoard items={state.schedule} />
        </div>
        <div className="lg:col-span-4">
          <WeatherBanner weather={weather} alerts={pulse?.alerts ?? []} />
        </div>
        <div className="glass-panel grid content-start gap-3 rounded-3xl p-5 lg:col-span-3">
          <p className="font-mono text-[10px] tracking-[0.28em] text-cyan-100/55">OPEN A DECK</p>
          <Link href="/portal/news" className={cn(buttonVariants({ variant: "outline" }), "h-11 justify-start")}>
            Newspaper
          </Link>
          <Link href="/portal/ops" className={cn(buttonVariants({ variant: "outline" }), "h-11 justify-start")}>
            Operations
          </Link>
          <Link href="/portal/lab" className={cn(buttonVariants({ variant: "outline" }), "h-11 justify-start")}>
            Lab & runway
          </Link>
          <Link href="/portal/games" className={cn(buttonVariants({ variant: "outline" }), "h-11 justify-start")}>
            Games console
          </Link>
        </div>
      </div>
    </div>
  )
}

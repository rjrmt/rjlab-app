"use client"

import { GamesLauncher } from "@/components/games/games-launcher"
import { usePortal } from "@/components/portal/portal-provider"
import { SpatialStage } from "@/components/spatial/flow-deck"

export function GamesConsole() {
  const portal = usePortal()
  const { state, games, privacy, mutate } = portal

  return (
    <SpatialStage>
      <div className="mx-auto grid max-w-3xl gap-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.28em] text-amber-200/80">ARCADE</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Games & live events</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-cyan-50/70">
            Launch Laly Live from the room, or pin a one-off link on this board. Lasting titles are added in lib/games.ts.
          </p>
        </div>
        <GamesLauncher
          games={games}
          pinned={state.pinnedGames}
          privacy={privacy}
          onAdd={(input) => mutate({ action: "add-game", ...input })}
          onRemove={(id) => mutate({ action: "remove-game", id })}
        />
      </div>
    </SpatialStage>
  )
}

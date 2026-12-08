"use client"

import { PhotoCard } from "@/components/visual/photo-card"
import { ART } from "@/lib/art"
import { GamesLauncher } from "@/components/games/games-launcher"
import { usePortal } from "@/components/portal/portal-provider"

export function GamesConsole() {
  const portal = usePortal()
  const { state, games, privacy, mutate } = portal

  return (
      <div className="mx-auto grid max-w-3xl gap-4">
        <PhotoCard
          src={ART.arcade}
          alt="Stage lights and confetti over a crowd"
          eyebrow="Arcade"
          title="Laly Live"
          detail="Play, the TV board, and the host console."
          aspect="aspect-[16/7]"
        />
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em]">Games</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#6e6e73]">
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
  )
}

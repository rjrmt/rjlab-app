import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { GamesHub } from "@/components/public/games-hub"
import { publicGames } from "@/lib/games"

export const metadata: Metadata = {
  title: "Games",
  description: "RJ Lab games, starting with Laly Live.",
}

export default function GamesPage() {
  return (
    <Suspense fallback={<div className="telemetry-grid min-h-dvh" />}>
      <GamesBody />
    </Suspense>
  )
}

async function GamesBody() {
  await connection()
  return <GamesHub games={publicGames()} />
}

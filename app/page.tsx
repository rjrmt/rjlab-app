import { Suspense } from "react"
import { connection } from "next/server"

import { FrontPage } from "@/components/public/front-page"
import { publicGames } from "@/lib/games"

export default function HomePage() {
  return (
    <Suspense fallback={<div className="telemetry-grid min-h-dvh" />}>
      <HomeBody />
    </Suspense>
  )
}

async function HomeBody() {
  await connection()
  return <FrontPage games={publicGames()} />
}

import type { Metadata } from "next"

import { GamesConsole } from "@/components/portal/games-console"

export const instant = false

export const metadata: Metadata = {
  title: "Games",
  robots: { index: false, follow: false },
}

export default function PortalGamesPage() {
  return <GamesConsole />
}

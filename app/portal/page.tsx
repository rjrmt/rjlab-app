import type { Metadata } from "next"
import { cookies } from "next/headers"
import { connection } from "next/server"
import { Suspense } from "react"

import { CommandCenter } from "@/components/portal/command-center"
import { labGames } from "@/lib/games"
import { verifySession } from "@/lib/session"
import { MODE_COOKIE, PRIVACY_COOKIE } from "@/lib/session-token"
import { getStore } from "@/lib/store"
import { parseModeChoice } from "@/lib/time"

export const metadata: Metadata = {
  title: "Command Center",
  robots: { index: false, follow: false },
}

export default function PortalPage() {
  return (
    <Suspense fallback={<PortalFallback />}>
      <PortalBody />
    </Suspense>
  )
}

async function PortalBody() {
  await connection()
  await verifySession()
  const state = await getStore().read()
  const jar = await cookies()
  return (
    <CommandCenter
      initialState={state}
      games={labGames()}
      initialNow={new Date().toISOString()}
      initialMode={parseModeChoice(jar.get(MODE_COOKIE)?.value)}
      initialPrivacy={jar.get(PRIVACY_COOKIE)?.value === "1"}
    />
  )
}

function PortalFallback() {
  return (
    <div className="telemetry-grid grid min-h-dvh place-items-center">
      <p className="font-mono text-xs tracking-[0.32em] text-cyan-100/70">CHECKING SESSION</p>
    </div>
  )
}

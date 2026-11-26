import { cookies } from "next/headers"
import { connection } from "next/server"
import { Suspense, type ReactNode } from "react"

import { PortalProvider } from "@/components/portal/portal-provider"
import { PortalShell } from "@/components/portal/portal-shell"
import { labGames } from "@/lib/games"
import { verifySession } from "@/lib/session"
import { MODE_COOKIE, PRIVACY_COOKIE } from "@/lib/session-token"
import { getStore } from "@/lib/store"
import { parseModeChoice } from "@/lib/time"

export const instant = false

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PortalFallback />}>
      <PortalGate>{children}</PortalGate>
    </Suspense>
  )
}

async function PortalGate({ children }: { children: ReactNode }) {
  await connection()
  await verifySession()
  const state = await getStore().read()
  const jar = await cookies()
  return (
    <PortalProvider
      initialState={state}
      games={labGames()}
      initialNow={new Date().toISOString()}
      initialMode={parseModeChoice(jar.get(MODE_COOKIE)?.value)}
      initialPrivacy={jar.get(PRIVACY_COOKIE)?.value === "1"}
    >
      <PortalShell>{children}</PortalShell>
    </PortalProvider>
  )
}

function PortalFallback() {
  return (
    <div className="telemetry-grid grid min-h-dvh place-items-center">
      <p className="font-mono text-xs tracking-[0.32em] text-cyan-100/70">CHECKING SESSION</p>
    </div>
  )
}

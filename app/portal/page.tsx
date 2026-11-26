import type { Metadata } from "next"

import { PortalOverview } from "@/components/portal/overview"

export const instant = false

export const metadata: Metadata = {
  title: "Overview",
  robots: { index: false, follow: false },
}

export default function PortalPage() {
  return <PortalOverview />
}

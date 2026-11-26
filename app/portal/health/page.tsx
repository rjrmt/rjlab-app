import type { Metadata } from "next"

import { HealthBoard } from "@/components/portal/health-board"

export const instant = false

export const metadata: Metadata = {
  title: "Health",
  robots: { index: false, follow: false },
}

export default function HealthPage() {
  return <HealthBoard />
}

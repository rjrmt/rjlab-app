import type { Metadata } from "next"

import { OpsBoard } from "@/components/portal/ops-board"

export const instant = false

export const metadata: Metadata = {
  title: "Operations",
  robots: { index: false, follow: false },
}

export default function OpsPage() {
  return <OpsBoard />
}

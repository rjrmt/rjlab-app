import type { Metadata } from "next"

import { MoreBoard } from "@/components/portal/more-board"

export const instant = false

export const metadata: Metadata = {
  title: "More",
  robots: { index: false, follow: false },
}

export default function MorePage() {
  return <MoreBoard />
}

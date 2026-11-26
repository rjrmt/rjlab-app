import type { Metadata } from "next"

import { LabBoard } from "@/components/portal/lab-board"

export const instant = false

export const metadata: Metadata = {
  title: "Lab",
  robots: { index: false, follow: false },
}

export default function LabPage() {
  return <LabBoard />
}

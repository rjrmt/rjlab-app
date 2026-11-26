import type { Metadata } from "next"

import { LifestyleBoard } from "@/components/portal/lifestyle-board"

export const instant = false

export const metadata: Metadata = {
  title: "Lifestyle",
  robots: { index: false, follow: false },
}

export default function LifestylePage() {
  return <LifestyleBoard />
}

import type { Metadata } from "next"

import { Newspaper } from "@/components/portal/newspaper"

export const instant = false

export const metadata: Metadata = {
  title: "Newspaper",
  robots: { index: false, follow: false },
}

export default function NewsPage() {
  return <Newspaper />
}

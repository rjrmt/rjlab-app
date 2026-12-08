import type { Metadata } from "next"

import { PortfolioHome } from "@/components/portfolio/portfolio-home"

export const metadata: Metadata = {
  title: { absolute: "RJ Ramautar" },
  description:
    "IT project manager in Fort Lauderdale. Brand activations at Laly Agency, campus systems at Fort Lauderdale High School, and a private desk behind the lock.",
  openGraph: {
    title: "RJ Ramautar",
    description:
      "An x-ray of the work: Laly activations, FLHS systems, and eleven years from the repair bench to the room.",
    url: "https://rjlab.app",
    siteName: "RJ Ramautar",
    type: "website",
  },
}

export default function HomePage() {
  return <PortfolioHome />
}

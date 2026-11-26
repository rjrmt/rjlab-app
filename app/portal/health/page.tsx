import type { Metadata } from "next"

import { HealthBoard } from "@/components/portal/health-board"

export const instant = false

export const metadata: Metadata = {
  title: "Health",
  robots: { index: false, follow: false },
}

export default async function HealthPage({
  searchParams,
}: {
  searchParams: Promise<{ whoop?: string | string[] }>
}) {
  const params = await searchParams
  const whoop = Array.isArray(params.whoop) ? params.whoop[0] : params.whoop
  return <HealthBoard whoopNotice={whoop} />
}

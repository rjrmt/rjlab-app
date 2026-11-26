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
  searchParams: Promise<{ whoop?: string | string[]; reason?: string | string[]; refresh?: string | string[] }>
}) {
  const params = await searchParams
  const whoop = first(params.whoop)
  const reason = cleanReason(first(params.reason))
  const refresh = first(params.refresh) === "missing" ? "missing" : undefined
  return <HealthBoard whoopNotice={whoop} whoopReason={reason} whoopRefresh={refresh} />
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

function cleanReason(value: string | undefined): string | undefined {
  if (!value || !/^[a-z0-9_]{1,40}$/.test(value)) return undefined
  return value
}

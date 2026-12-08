"use client"

import { useSearchParams } from "next/navigation"

import { PortalGate } from "@/components/portfolio/portal-gate"

export function LoginScreen({ hint }: { hint: string }) {
  const params = useSearchParams()
  return <PortalGate hint={hint} next={safeNext(params.get("next"))} variant="page" />
}

function safeNext(value: string | null): string {
  if (!value || !/^\/portal(\/[A-Za-z0-9/_-]*)?$/.test(value)) return "/portal"
  return value
}

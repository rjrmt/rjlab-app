import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function HudFrame({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return <section className={cn("widget relative flex min-h-0 flex-col overflow-hidden", className)}>{children}</section>
}

export function Kicker({
  children,
  tone = "cyan",
}: {
  children: ReactNode
  tone?: "cyan" | "amber"
}) {
  return (
    <p className={cn("text-[13px] font-medium", tone === "amber" ? "text-[#FFB347]" : "text-white/50")}>{children}</p>
  )
}

export function StatusDot({ live }: { live: boolean }) {
  return (
    <span
      className={cn("size-2 rounded-full", live ? "bg-[#2DD4BF]" : "bg-[#FFB347]")}
      aria-hidden
    />
  )
}

export function PrivateVeil({
  on,
  children,
  label = "Private",
}: {
  on: boolean
  children: ReactNode
  label?: string
}) {
  if (!on) return children
  return (
    <div className="relative min-h-16">
      <div aria-hidden className="pointer-events-none blur-xl select-none">
        {children}
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-xs font-medium text-[#FFB347]">{label}</span>
      </div>
    </div>
  )
}

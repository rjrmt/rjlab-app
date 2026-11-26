import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function HudFrame({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        "relative flex min-h-0 flex-col border border-cyan-200/15 bg-[#0c121a]/90",
        className,
      )}
    >
      <span className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l border-cyan-200/80" />
      <span className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t border-r border-cyan-200/80" />
      <span className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b border-l border-cyan-200/80" />
      <span className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-cyan-200/80" />
      {children}
    </section>
  )
}

export function Kicker({
  children,
  tone = "cyan",
}: {
  children: ReactNode
  tone?: "cyan" | "amber"
}) {
  return (
    <p
      className={cn(
        "font-mono text-[10px] tracking-[0.28em]",
        tone === "amber" ? "text-amber-200/80" : "text-cyan-100/55",
      )}
    >
      {children}
    </p>
  )
}

export function StatusDot({ live }: { live: boolean }) {
  return (
    <span className="relative flex size-1.5" aria-hidden>
      {live ? (
        <span className="absolute inline-flex size-full rounded-full bg-cyan-300 opacity-70 motion-safe:animate-ping" />
      ) : null}
      <span className={cn("relative size-1.5 rounded-full", live ? "bg-cyan-300" : "bg-amber-300")} />
    </span>
  )
}

export function PrivateVeil({
  on,
  children,
  label = "PRIVATE",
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
        <span className="font-mono text-[10px] tracking-[0.32em] text-amber-100/85">{label}</span>
      </div>
    </div>
  )
}

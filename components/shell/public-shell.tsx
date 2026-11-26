"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Gamepad2, Lock, Radar } from "lucide-react"
import type { ReactNode } from "react"

import { useNow } from "@/components/use-now"
import { formatClock, formatDay } from "@/lib/time"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/", label: "Desk", icon: Radar },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/portal", label: "Portal", icon: Lock },
] as const

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const now = useNow()

  return (
    <div className="telemetry-grid min-h-dvh text-foreground">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090f]/75 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <Link href="/" className="mr-auto flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-2xl border border-cyan-100/30 bg-white/5">
              <span className="size-2 rounded-full bg-amber-300 shadow-[0_0_12px_#f0b429]" />
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-[0.22em]">RJ LAB</span>
              <span className="block font-mono text-[10px] tracking-[0.18em] text-cyan-100/50">FORT LAUDERDALE</span>
            </span>
          </Link>
          <Clock label="UTC" value={now ? formatClock(now, "UTC") : "--:--:--"} />
          <Clock label="ET" value={now ? formatClock(now, "America/New_York") : "--:--:--"} />
          <span className="hidden font-mono text-[10px] tracking-[0.16em] text-cyan-100/45 xl:inline">
            {now ? formatDay(now, "America/New_York") : ""}
          </span>
          <Link
            href="/portal"
            className="hidden h-11 items-center gap-2 rounded-full border border-cyan-100/20 px-4 text-sm lg:inline-flex"
          >
            <Lock className="size-4" />
            Portal
          </Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-7xl px-4 pt-4 pb-[calc(8.5rem+env(safe-area-inset-bottom))] lg:pb-8">
        {children}
      </div>
      <nav
        className="dock-bar fixed inset-x-3 z-40 flex rounded-full p-1.5 lg:hidden"
        style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        aria-label="Public"
      >
        {TABS.map((tab) => {
          const active = tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href)
          const Icon = tab.icon
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-sm",
                active ? "bg-cyan-200 text-slate-950" : "text-cyan-50/75",
              )}
            >
              <Icon className="size-4" />
              {tab.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

function Clock({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-100/45">{label}</p>
      <p className="nums font-mono text-sm leading-none sm:text-base">{value}</p>
    </div>
  )
}

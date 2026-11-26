"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Gamepad2, Lock, SunMedium } from "lucide-react"
import type { ReactNode } from "react"

import { useNow } from "@/components/use-now"
import { formatZoneClock } from "@/lib/time"
import { cn } from "@/lib/utils"

const TABS = [
  { href: "/", label: "Home", icon: SunMedium },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/portal", label: "Portal", icon: Lock },
] as const

export function PublicShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const now = useNow()

  return (
    <div className="apple-canvas min-h-dvh text-foreground">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0B0B0F]/70 px-4 py-3 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3">
          <Link href="/" className="mr-auto">
            <span className="block text-sm font-semibold tracking-tight">RJ Lab</span>
            <span className="block text-xs text-white/45">Fort Lauderdale</span>
          </Link>
          <p className="nums text-sm text-white/80">{now ? formatZoneClock(now, "America/New_York") : "—"}</p>
          <span className="text-xs text-white/40">ET</span>
          <Link
            href="/portal"
            className="hidden h-11 items-center gap-2 rounded-full bg-[#F4EDE4] px-4 text-sm font-medium text-[#121218] lg:inline-flex"
          >
            <Lock className="size-4" />
            RJ Portal
          </Link>
        </div>
      </header>
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-[calc(7.5rem+env(safe-area-inset-bottom))] lg:pb-10">
        {children}
      </div>
      <nav
        className="dock-bar fixed inset-x-3 z-40 grid grid-cols-3 rounded-[28px] p-1 lg:hidden"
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
                "flex h-12 items-center justify-center gap-2 rounded-[22px] text-sm",
                active ? "bg-[#F4EDE4] text-[#121218]" : "text-white/70",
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

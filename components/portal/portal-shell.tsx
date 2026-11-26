"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Eye, EyeOff, FlaskConical, Gamepad2, LayoutDashboard, LogOut, Maximize2, Newspaper, Radar } from "lucide-react"
import type { ReactNode } from "react"

import { NightClock } from "@/components/portal/tiles"
import { usePortal } from "@/components/portal/portal-provider"
import { Button } from "@/components/ui/button"
import { formatClock, formatDay, MODE_LABEL, type ModeChoice } from "@/lib/time"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/portal", label: "Overview", icon: LayoutDashboard },
  { href: "/portal/ops", label: "Ops", icon: Radar },
  { href: "/portal/news", label: "News", icon: Newspaper },
  { href: "/portal/lab", label: "Lab", icon: FlaskConical },
  { href: "/portal/games", label: "Games", icon: Gamepad2 },
] as const

const CHOICES: ModeChoice[] = ["auto", "morning", "ops", "night"]

export function PortalShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const portal = usePortal()
  const night = portal.mode === "night"

  return (
    <div data-display={portal.mode} className="cc-root telemetry-grid min-h-dvh text-foreground lg:pl-[104px]">
      <aside className="glass-panel fixed inset-y-3 left-3 z-30 hidden w-[88px] flex-col items-center gap-2 rounded-3xl p-2 lg:flex">
        <Link href="/portal" className="grid size-12 place-items-center rounded-2xl border border-cyan-100/20">
          <span className="size-2 rounded-full bg-amber-300 shadow-[0_0_12px_#f0b429]" />
          <span className="sr-only">RJ Lab overview</span>
        </Link>
        <nav className="mt-2 grid w-full gap-1" aria-label="Command center">
          {NAV.map((item) => {
            const active = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "grid h-14 place-items-center rounded-2xl text-[10px] tracking-[0.08em]",
                  active ? "bg-cyan-200 text-slate-950" : "text-cyan-50/70 hover:bg-white/5",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      <header className="cc-chrome sticky top-0 z-20 border-b border-white/10 bg-[#07090f]/70 px-4 py-3 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-auto">
            <p className="text-sm font-semibold tracking-[0.2em]">RJ LAB</p>
            <p className="font-mono text-[10px] tracking-[0.16em] text-cyan-100/50">
              {portal.choice === "auto" ? `AUTO · ${MODE_LABEL[portal.mode].toUpperCase()}` : MODE_LABEL[portal.mode].toUpperCase()}
            </p>
          </div>
          <div role="radiogroup" aria-label="Display mode" className="grid grid-cols-4 gap-1">
            {CHOICES.map((option) => (
              <Button
                key={option}
                type="button"
                role="radio"
                aria-checked={portal.choice === option}
                variant={portal.choice === option ? "default" : "outline"}
                className="h-11 px-2.5 text-[11px] tracking-wide uppercase"
                onClick={() => portal.choose(option)}
              >
                {option}
              </Button>
            ))}
          </div>
          <Button
            type="button"
            variant={portal.privacy ? "default" : "outline"}
            className="h-11"
            aria-pressed={portal.privacy}
            aria-keyshortcuts="P"
            onClick={portal.togglePrivacy}
          >
            {portal.privacy ? <EyeOff /> : <Eye />}
            <span className="hidden sm:inline">Privacy</span>
          </Button>
          <Button type="button" variant="outline" className="hidden h-11 sm:inline-flex" onClick={() => void portal.toggleFull()}>
            <Maximize2 />
            <span className="sr-only">Fullscreen</span>
          </Button>
          <p className="nums hidden font-mono text-sm md:block">{formatClock(portal.now, "America/New_York")}</p>
          <Button type="button" variant="ghost" className="h-11" onClick={() => void portal.logout()}>
            <LogOut />
            <span className="sr-only">Log out</span>
          </Button>
        </div>
      </header>

      {portal.state.example && !night ? (
        <p className="border-b border-amber-200/20 bg-amber-200/8 px-4 py-2 font-mono text-[10px] tracking-[0.14em] text-amber-100/80">
          STARTER DATA · Neo, Ops, and Ace replace this when they post to /api/briefing
        </p>
      ) : null}

      <div className="px-4 pt-4 pb-[calc(8.5rem+env(safe-area-inset-bottom))] lg:pb-8">
        {night ? (
          <NightClock
            time={formatClock(portal.now, "America/New_York")}
            day={formatDay(portal.now, "America/New_York")}
            utc={formatClock(portal.now, "UTC")}
            headline={portal.state.headline}
          />
        ) : (
          children
        )}
      </div>

      <nav
        className="dock-bar fixed inset-x-3 z-40 grid grid-cols-5 rounded-full p-1 lg:hidden"
        style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        aria-label="Command center"
      >
        {NAV.map((item) => {
          const active = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[9px] tracking-[0.04em]",
                active ? "bg-cyan-200 text-slate-950" : "text-cyan-50/75",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

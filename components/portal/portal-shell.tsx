"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "framer-motion"
import {
  Ellipsis,
  Eye,
  EyeOff,
  Briefcase,
  FlaskConical,
  Gamepad2,
  Heart,
  LayoutDashboard,
  LogOut,
  Maximize2,
  Newspaper,
  SunMedium,
} from "lucide-react"
import type { ReactNode } from "react"

import { NightClock } from "@/components/portal/tiles"
import { usePortal } from "@/components/portal/portal-provider"
import { Button } from "@/components/ui/button"
import { formatClock, formatDay, MODE_LABEL, type ModeChoice } from "@/lib/time"
import { cn } from "@/lib/utils"

const SIDEBAR = [
  { href: "/portal", label: "Today", icon: LayoutDashboard },
  { href: "/portal/health", label: "Health", icon: Heart },
  { href: "/portal/lifestyle", label: "Lifestyle", icon: SunMedium },
  { href: "/portal/news", label: "Paper", icon: Newspaper },
  { href: "/portal/ops", label: "Ops", icon: Briefcase },
  { href: "/portal/lab", label: "Lab", icon: FlaskConical },
  { href: "/portal/games", label: "Games", icon: Gamepad2 },
] as const

const TABS = [
  { href: "/portal", label: "Today", icon: LayoutDashboard },
  { href: "/portal/health", label: "Health", icon: Heart },
  { href: "/portal/lifestyle", label: "Life", icon: SunMedium },
  { href: "/portal/news", label: "News", icon: Newspaper },
  { href: "/portal/more", label: "More", icon: Ellipsis },
] as const

const MORE = ["/portal/more", "/portal/ops", "/portal/lab", "/portal/games"]
const CHOICES: { id: ModeChoice; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "morning", label: "Morning" },
  { id: "ops", label: "Day" },
  { id: "night", label: "Night" },
]

export function PortalShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const portal = usePortal()
  const night = portal.mode === "night"
  const reduce = useReducedMotion()

  return (
    <div data-display={portal.mode} className="apple-canvas cc-root min-h-dvh text-foreground lg:pl-[248px]">
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-[220px] flex-col rounded-[22px] border border-black/5 bg-white p-3 shadow-[0_10px_30px_rgba(0,0,0,0.05)] lg:flex">
        <Link href="/portal" className="px-3 py-2">
          <p className="text-sm font-semibold tracking-tight">RJ</p>
          <p className="text-xs text-[#6e6e73]">Fort Lauderdale</p>
        </Link>
        <nav className="mt-3 grid gap-1" aria-label="Command center">
          {SIDEBAR.map((item) => {
            const active = item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href)
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex h-11 items-center gap-3 rounded-2xl px-3 text-[15px]",
                  active ? "text-white" : "text-[#6e6e73] hover:bg-black/5",
                )}
              >
                {active ? <ActivePill layoutId="desk-pill" reduce={Boolean(reduce)} radius="rounded-2xl" /> : null}
                <span className="relative z-10 flex items-center gap-3">
                  <Icon className="size-4" />
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>
      </aside>

      <header className="cc-chrome sticky top-0 z-20 border-b border-black/5 bg-[#f5f5f7]/80 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
          <div className="mr-auto lg:hidden">
            <p className="text-sm font-semibold">RJ Lab</p>
            <p className="text-xs text-[#6e6e73]">{MODE_LABEL[portal.mode]}</p>
          </div>
          <div role="radiogroup" aria-label="Display mode" className="grid grid-cols-4 rounded-full bg-black/5 p-1">
            {CHOICES.map((option) => {
              const active = portal.choice === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={cn(
                    "relative h-11 rounded-full px-2.5 text-[13px] sm:px-3",
                    active ? "text-[#1d1d1f]" : "text-[#6e6e73]",
                  )}
                  onClick={() => portal.choose(option.id)}
                >
                  {active ? <ActivePill layoutId="mode-pill" reduce={Boolean(reduce)} radius="rounded-full" tone="white" /> : null}
                  <span className="relative z-10">{option.label}</span>
                </button>
              )
            })}
          </div>
          <Button
            type="button"
            variant={portal.privacy ? "default" : "outline"}
            className="h-11 rounded-full"
            aria-pressed={portal.privacy}
            aria-keyshortcuts="P"
            onClick={portal.togglePrivacy}
          >
            {portal.privacy ? <EyeOff /> : <Eye />}
            <span className="hidden sm:inline">Privacy</span>
          </Button>
          <Button type="button" variant="outline" className="hidden h-11 rounded-full sm:inline-flex" onClick={() => void portal.toggleFull()}>
            <Maximize2 />
            <span className="sr-only">Fullscreen</span>
          </Button>
          <p className="nums hidden text-sm md:block">{formatClock(portal.now, "America/New_York")}</p>
          <Button type="button" variant="ghost" className="h-11 rounded-full" onClick={() => void portal.logout()}>
            <LogOut />
            <span className="sr-only">Log out</span>
          </Button>
        </div>
      </header>

      {portal.state.example && !night ? (
        <p className="border-b border-[#0071e3]/20 bg-[#0071e3]/10 px-4 py-2 text-xs text-[#1d1d1f]">
          Starter board. Neo, Ops, and Ace replace it when they post to the briefing webhook.
        </p>
      ) : null}

      <div className="px-4 pt-6 pb-[calc(7.5rem+env(safe-area-inset-bottom))] sm:px-6 lg:pb-12">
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
        className="dock-bar fixed inset-x-3 z-40 grid grid-cols-5 rounded-[28px] p-1 lg:hidden"
        style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        aria-label="Command center"
      >
        {TABS.map((item) => {
          const active = item.href === "/portal/more" ? MORE.some((href) => pathname === href || pathname.startsWith(`${href}/`)) : item.href === "/portal" ? pathname === "/portal" : pathname.startsWith(item.href)
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex h-12 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[11px]",
                active ? "text-white" : "text-[#6e6e73]",
              )}
            >
              {active ? <ActivePill layoutId="tab-pill" reduce={Boolean(reduce)} radius="rounded-[22px]" /> : null}
              <span className="relative z-10 flex flex-col items-center gap-0.5">
                <Icon className="size-4" />
                {item.label}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}

function ActivePill({ layoutId, reduce, radius, tone = "blue" }: { layoutId: string; reduce: boolean; radius: string; tone?: "blue" | "white" }) {
  const fill = tone === "white" ? "bg-white shadow-sm" : "bg-[#0071e3]"
  if (reduce) return <span className={cn("absolute inset-0", fill, radius)} />
  return <motion.span layoutId={layoutId} className={cn("absolute inset-0", fill, radius)} transition={{ type: "spring", stiffness: 420, damping: 34 }} />
}

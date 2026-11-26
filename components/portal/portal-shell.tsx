"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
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

  return (
    <div data-display={portal.mode} className="apple-canvas cc-root min-h-dvh text-foreground lg:pl-[248px]">
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-[220px] flex-col rounded-[28px] border border-white/10 bg-white/5 p-3 backdrop-blur-2xl lg:flex">
        <Link href="/portal" className="px-3 py-2">
          <p className="text-sm font-semibold tracking-tight">RJ Lab</p>
          <p className="text-xs text-white/45">Fort Lauderdale</p>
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
                  "flex h-11 items-center gap-3 rounded-2xl px-3 text-sm",
                  active ? "bg-[#F4EDE4] text-[#121218]" : "text-white/75 hover:bg-white/6",
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      <header className="cc-chrome sticky top-0 z-20 border-b border-white/10 bg-[#0B0B0F]/70 px-4 py-3 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
          <div className="mr-auto lg:hidden">
            <p className="text-sm font-semibold">RJ Lab</p>
            <p className="text-xs text-white/45">{MODE_LABEL[portal.mode]}</p>
          </div>
          <div role="radiogroup" aria-label="Display mode" className="grid grid-cols-4 rounded-full bg-white/6 p-1">
            {CHOICES.map((option) => (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={portal.choice === option.id}
                className={cn(
                  "h-9 rounded-full px-2.5 text-xs sm:px-3",
                  portal.choice === option.id ? "bg-[#F4EDE4] text-[#121218]" : "text-white/65",
                )}
                onClick={() => portal.choose(option.id)}
              >
                {option.label}
              </button>
            ))}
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
        <p className="border-b border-[#FFB347]/20 bg-[#FFB347]/8 px-4 py-2 text-xs text-[#FFD7A1]">
          Starter board. Neo, Ops, and Ace replace it when they post to the briefing webhook.
        </p>
      ) : null}

      <div className="px-4 pt-5 pb-[calc(7.5rem+env(safe-area-inset-bottom))] lg:pb-10">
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
                "flex h-12 flex-col items-center justify-center gap-0.5 rounded-[22px] text-[10px]",
                active ? "bg-[#F4EDE4] text-[#121218]" : "text-white/70",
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

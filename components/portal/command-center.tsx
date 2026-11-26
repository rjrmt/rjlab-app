"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, LogOut, Maximize2, Minimize2 } from "lucide-react"

import { GamesLauncher } from "@/components/games/games-launcher"
import { ActionPad } from "@/components/portal/action-pad"
import {
  LabTile,
  LalyTile,
  NightClock,
  PriorityBoard,
  SavingsTile,
  ScheduleBoard,
  WeatherBanner,
} from "@/components/portal/tiles"
import { Button } from "@/components/ui/button"
import { useNow } from "@/components/use-now"
import { usePublicSignals } from "@/components/use-public-signals"
import type { LabGame } from "@/lib/games"
import type { CommandState } from "@/lib/types"
import { formatClock, formatDay, MODE_LABEL, resolveMode, type DisplayMode, type ModeChoice } from "@/lib/time"

const CHOICES: ModeChoice[] = ["auto", "morning", "ops", "night"]

export function CommandCenter({
  initialState,
  games,
  initialNow,
  initialMode,
  initialPrivacy,
}: {
  initialState: CommandState
  games: LabGame[]
  initialNow: string
  initialMode: ModeChoice
  initialPrivacy: boolean
}) {
  const router = useRouter()
  const now = useNow(initialNow)
  const { weather, pulse } = usePublicSignals()
  const [state, setState] = useState(initialState)
  const [choice, setChoice] = useState<ModeChoice>(initialMode)
  const [privacy, setPrivacy] = useState(initialPrivacy)
  const [sync, setSync] = useState("")
  const [full, setFull] = useState(false)
  const inflight = useRef(false)

  const mode: DisplayMode = resolveMode(choice, now ?? new Date(initialNow))

  useEffect(() => {
    const onChange = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", onChange)
    return () => document.removeEventListener("fullscreenchange", onChange)
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "p" || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLElement) {
        const tag = target.tagName
        if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return
      }
      event.preventDefault()
      setPrivacy((current) => {
        const next = !current
        writeCookie("rj_cc_privacy", next ? "1" : "0")
        return next
      })
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  useEffect(() => {
    let cancel = false
    const id = window.setInterval(async () => {
      if (cancel || inflight.current || document.hidden) return
      try {
        const response = await fetch("/api/state", { cache: "no-store" })
        if (response.status === 401) {
          router.push("/login")
          return
        }
        if (!response.ok) return
        const next = (await response.json()) as CommandState
        if (!cancel) setState((current) => (current.revision === next.revision ? current : next))
      } catch {
        if (!cancel) setSync("The board link dropped. Retrying.")
      }
    }, 15_000)
    return () => {
      cancel = true
      window.clearInterval(id)
    }
  }, [router])

  async function refresh(announce: boolean) {
    try {
      const response = await fetch("/api/state", { cache: "no-store" })
      if (response.status === 401) {
        router.push("/login")
        return
      }
      if (!response.ok) throw new Error("state")
      const next = (await response.json()) as CommandState
      setState((current) => (current.revision === next.revision ? current : next))
      if (announce) setSync(`Synced ${new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`)
    } catch {
      setSync("The board link dropped. Retrying.")
    }
  }

  async function mutate(body: unknown): Promise<boolean> {
    inflight.current = true
    setSync("")
    try {
      const response = await fetch("/api/state", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      })
      if (response.status === 401) {
        router.push("/login")
        return false
      }
      if (!response.ok) {
        setSync("The board did not save that.")
        return false
      }
      setState((await response.json()) as CommandState)
      return true
    } catch {
      setSync("The board link dropped.")
      return false
    } finally {
      inflight.current = false
    }
  }

  function choose(next: ModeChoice) {
    setChoice(next)
    writeCookie("rj_cc_mode", next)
  }

  function togglePrivacy() {
    setPrivacy((current) => {
      const next = !current
      writeCookie("rj_cc_privacy", next ? "1" : "0")
      return next
    })
  }

  async function toggleFull() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setSync("Fullscreen was blocked by the browser.")
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/")
    router.refresh()
  }

  const clock = now ?? new Date(initialNow)

  return (
    <div
      data-display={mode}
      className={`cc-root telemetry-grid flex flex-col text-foreground ${mode === "night" ? "h-dvh" : "min-h-dvh"}`}
    >
      <header className="cc-chrome flex flex-wrap items-center gap-2 border-b border-cyan-200/15 px-3 py-2">
        <div className="mr-auto">
          <p className="text-sm font-semibold tracking-[0.2em]">RJ LAB</p>
          <p className="font-mono text-[10px] tracking-[0.16em] text-cyan-100/50">
            {choice === "auto" ? `AUTO · ${MODE_LABEL[mode].toUpperCase()}` : MODE_LABEL[mode].toUpperCase()}
          </p>
        </div>
        <div role="radiogroup" aria-label="Display mode" className="flex gap-1">
          {CHOICES.map((option) => (
            <Button
              key={option}
              type="button"
              role="radio"
              aria-checked={choice === option}
              variant={choice === option ? "default" : "outline"}
              className="h-10 px-2.5 text-[11px] tracking-wide uppercase"
              onClick={() => choose(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <Button
          type="button"
          variant={privacy ? "default" : "outline"}
          className="h-10"
          aria-pressed={privacy}
          aria-keyshortcuts="P"
          onClick={togglePrivacy}
        >
          {privacy ? <EyeOff /> : <Eye />}
          Privacy
        </Button>
        <Button type="button" variant="outline" className="h-10" onClick={() => void toggleFull()} aria-pressed={full}>
          {full ? <Minimize2 /> : <Maximize2 />}
          <span className="sr-only">{full ? "Exit fullscreen" : "Enter fullscreen"}</span>
        </Button>
        <p className="hidden font-mono text-sm tabular-nums md:block">{formatClock(clock, "America/New_York")}</p>
        <Button type="button" variant="ghost" className="h-10" onClick={() => void logout()}>
          <LogOut />
          <span className="sr-only">Log out</span>
        </Button>
      </header>

      {state.example && mode !== "night" ? (
        <p className="border-b border-amber-200/20 bg-amber-200/8 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-amber-100/80">
          STARTER DATA · Neo, Ops, and Ace replace this when they post to /api/briefing
        </p>
      ) : null}

      {mode === "night" ? (
        <NightClock
          time={formatClock(clock, "America/New_York")}
          day={formatDay(clock, "America/New_York")}
          utc={formatClock(clock, "UTC")}
          headline={state.headline}
        />
      ) : (
        <div className="grid items-start gap-3 p-3 lg:grid-cols-12">
          {mode === "morning" ? (
            <p className="text-sm text-amber-100/80 lg:col-span-12">Morning briefing. Clear the top three, then the day.</p>
          ) : null}
          <div className={mode === "morning" ? "min-h-64 lg:col-span-7" : "min-h-64 lg:col-span-5"}>
            <PriorityBoard items={state.priorities} privacy={privacy} onToggle={(id) => void mutate({ action: "toggle-priority", id })} />
          </div>
          <div className={mode === "morning" ? "min-h-52 lg:col-span-5" : "min-h-52 lg:col-span-4"}>
            <ScheduleBoard items={state.schedule} />
          </div>
          <div className={mode === "morning" ? "min-h-40 lg:col-span-12" : "min-h-40 lg:col-span-3"}>
            <WeatherBanner weather={weather} alerts={pulse?.alerts ?? []} />
          </div>
          <div className="min-h-52 lg:col-span-4 lg:min-h-0">
            <LalyTile items={state.activations} privacy={privacy} />
          </div>
          <div className="min-h-52 lg:col-span-4 lg:min-h-0">
            <SavingsTile savings={state.savings} privacy={privacy} />
          </div>
          <div className="min-h-64 lg:col-span-4 lg:min-h-0">
            <GamesLauncher
              games={games}
              pinned={state.pinnedGames}
              privacy={privacy}
              onAdd={(input) => mutate({ action: "add-game", ...input })}
              onRemove={(id) => mutate({ action: "remove-game", id })}
            />
          </div>
          <div className="min-h-48 lg:col-span-6 lg:min-h-0">
            <LabTile items={state.queue} />
          </div>
          <div className="min-h-56 lg:col-span-6 lg:min-h-0">
            <ActionPad
              feed={state.feed}
              notes={state.notes}
              privacy={privacy}
              sync={sync}
              onNote={(text) => mutate({ action: "add-note", text })}
              onPriority={(title) => mutate({ action: "add-priority", title })}
              onRefresh={() => refresh(true)}
              onRemoveNote={(id) => mutate({ action: "remove-note", id })}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`
}

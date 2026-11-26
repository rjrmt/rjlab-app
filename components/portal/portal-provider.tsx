"use client"

import { useRouter } from "next/navigation"
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"

import { useNow } from "@/components/use-now"
import { usePublicSignals } from "@/components/use-public-signals"
import type { LabGame } from "@/lib/games"
import type { PublicPulse, PublicWeather } from "@/lib/public-types"
import type { CommandState } from "@/lib/types"
import { resolveMode, type DisplayMode, type ModeChoice } from "@/lib/time"

type PortalContextValue = {
  state: CommandState
  games: LabGame[]
  now: Date
  choice: ModeChoice
  mode: DisplayMode
  privacy: boolean
  sync: string
  weather: PublicWeather | null
  pulse: PublicPulse | null
  choose: (next: ModeChoice) => void
  togglePrivacy: () => void
  toggleFull: () => Promise<void>
  logout: () => Promise<void>
  refresh: (announce: boolean) => Promise<void>
  mutate: (body: unknown) => Promise<boolean>
}

const PortalContext = createContext<PortalContextValue | null>(null)

export function PortalProvider({
  initialState,
  games,
  initialNow,
  initialMode,
  initialPrivacy,
  children,
}: {
  initialState: CommandState
  games: LabGame[]
  initialNow: string
  initialMode: ModeChoice
  initialPrivacy: boolean
  children: ReactNode
}) {
  const router = useRouter()
  const now = useNow(initialNow)
  const { weather, pulse } = usePublicSignals()
  const [state, setState] = useState(initialState)
  const [choice, setChoice] = useState<ModeChoice>(initialMode)
  const [privacy, setPrivacy] = useState(initialPrivacy)
  const [sync, setSync] = useState("")
  const inflight = useRef(false)
  const clock = now ?? new Date(initialNow)
  const mode = resolveMode(choice, clock)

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

  const value: PortalContextValue = {
    state,
    games,
    now: clock,
    choice,
    mode,
    privacy,
    sync,
    weather,
    pulse,
    choose,
    togglePrivacy,
    toggleFull,
    logout,
    refresh,
    mutate,
  }

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>
}

export function usePortal() {
  const value = useContext(PortalContext)
  if (!value) throw new Error("usePortal must be used inside the portal shell")
  return value
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`
}

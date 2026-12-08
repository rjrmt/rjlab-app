"use client"

import { useReducedMotion } from "framer-motion"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"] as const

const GateScene = dynamic(() => import("@/components/portfolio/xray-scene").then((mod) => mod.XrayScene), {
  ssr: false,
})

export function PortalGate({
  hint = "",
  next = "/portal",
  variant = "panel",
}: {
  hint?: string
  next?: string
  variant?: "panel" | "page"
}) {
  const router = useRouter()
  const reduce = useReducedMotion()
  const openTimer = useRef<number | null>(null)
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [opening, setOpening] = useState(false)

  useEffect(() => {
    return () => {
      if (openTimer.current) window.clearTimeout(openTimer.current)
    }
  }, [])

  async function submit(event?: React.FormEvent) {
    event?.preventDefault()
    if (!pin || pending) return
    setPending(true)
    setError("")
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pin }),
      })
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null
        setError(body?.error || "That PIN does not match.")
        setPin("")
        setPending(false)
        return
      }
      setOpening(true)
      openTimer.current = window.setTimeout(() => {
        router.push(next)
        router.refresh()
      }, reduce ? 0 : 520)
    } catch {
      setError("The sign-in link dropped.")
      setPending(false)
    }
  }

  function press(key: (typeof KEYS)[number]) {
    if (pending) return
    if (key === "C") {
      setPin("")
      setError("")
      return
    }
    if (key === "OK") {
      void submit()
      return
    }
    setPin((current) => (current + key).slice(0, 12))
  }

  const keypad = (
    <form onSubmit={submit} className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.06)] md:p-6">
      <p className="text-[13px] font-medium text-[#0071e3]">Private</p>
      {variant === "page" ? (
        <>
          <h1 className="mt-3 text-4xl leading-none font-semibold tracking-[-0.022em] text-[#1d1d1f]">The other room.</h1>
          <p className="mt-4 text-sm leading-6 text-[#6e6e73]">
            This lock opens the operating desk. Ops, health, the lab, the paper. The personal dashboard is the next build. The door is already real.
          </p>
        </>
      ) : (
        <p className="mt-3 text-sm leading-6 text-[#6e6e73]">PIN opens the desk.</p>
      )}
      <label className="mt-6 grid gap-2">
        <span className="text-[12px] font-medium text-[#6e6e73]">PIN</span>
        <input
          value={pin}
          onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 12))}
          inputMode="numeric"
          autoComplete="off"
          type="password"
          aria-invalid={Boolean(error)}
          aria-label="Portal PIN"
          className="h-12 rounded-2xl border border-black/10 bg-[#f5f5f7] text-center font-mono text-lg tracking-[0.45em] text-[#1d1d1f] outline-none focus:border-[#0071e3]"
        />
      </label>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            disabled={pending}
            className={
              key === "OK"
                ? "h-12 rounded-2xl bg-[#0071e3] text-sm font-semibold text-white disabled:opacity-50"
                : "h-12 rounded-2xl bg-[#f5f5f7] text-sm font-medium text-[#1d1d1f] disabled:opacity-50"
            }
          >
            {key === "C" ? "Clear" : key}
          </button>
        ))}
      </div>
      {error ? <p className="mt-3 text-sm text-[#ff3b30]">{error}</p> : null}
      {hint ? <p className="mt-3 text-xs leading-5 text-[#6e6e73]">{hint}</p> : null}
    </form>
  )

  const veil = opening ? (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-[#f5f5f7] px-6 text-center text-[#1d1d1f]" role="status" aria-live="polite">
      <div>
        <p className="text-[13px] font-medium text-[#0071e3]">Private</p>
        <p className="mt-2 text-[40px] leading-none font-semibold tracking-[-0.03em]">The desk.</p>
        <p className="mt-3 text-[15px] text-[#3a3a3c]">Paper, weather, health, soundtrack.</p>
      </div>
    </div>
  ) : null

  if (variant === "page") {
    return (
      <div className="relative min-h-dvh bg-[#f5f5f7] text-[#1d1d1f]">
        {veil}
        <GateScene pose="gate" />
        <div className="relative z-10 grid min-h-dvh place-items-center px-5 py-16">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-6 inline-block text-[13px] font-medium text-[#0071e3]">
              ← Record
            </Link>
            {keypad}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md justify-self-end">
      {veil}
      {keypad}
    </div>
  )
}

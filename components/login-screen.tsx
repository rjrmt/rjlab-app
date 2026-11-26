"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"

import { HudFrame, Kicker } from "@/components/hud-frame"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"] as const

export function LoginScreen({ hint }: { hint: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get("next"))
  const [pin, setPin] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)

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
        return
      }
      router.push(next)
      router.refresh()
    } catch {
      setError("The sign-in link dropped.")
    } finally {
      setPending(false)
    }
  }

  function press(key: (typeof KEYS)[number]) {
    if (key === "C") {
      setPin("")
      return
    }
    if (key === "OK") {
      void submit()
      return
    }
    setPin((current) => (current + key).slice(0, 12))
  }

  return (
    <div className="telemetry-grid grid min-h-dvh place-items-center px-4 py-10">
      <HudFrame className="w-full max-w-sm p-5">
        <Kicker>RJ Portal</Kicker>
        <h1 className="mt-1 text-xl font-medium">Unlock the command center</h1>
        <p className="mt-1 text-sm text-cyan-50/65">Private board for the bedroom Surface.</p>
        <form onSubmit={submit} className="mt-5 grid gap-3">
          <label className="grid gap-2">
            <span className="font-mono text-[10px] tracking-[0.28em] text-cyan-100/55">PIN</span>
            <Input
              value={pin}
              onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 12))}
              inputMode="numeric"
              autoComplete="off"
              type="password"
              className="h-12 text-center font-mono text-lg tracking-[0.4em]"
              aria-invalid={Boolean(error)}
            />
          </label>
          <div className="grid grid-cols-3 gap-2">
            {KEYS.map((key) => (
              <Button
                key={key}
                type="button"
                variant={key === "OK" ? "default" : "outline"}
                className="h-14 text-lg"
                onClick={() => press(key)}
              >
                {key === "C" ? "Clear" : key}
              </Button>
            ))}
          </div>
          {error ? <p className="text-sm text-amber-200">{error}</p> : null}
          {hint ? <p className="text-xs leading-5 text-cyan-50/50">{hint}</p> : null}
        </form>
      </HudFrame>
    </div>
  )
}

function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/portal") || value.startsWith("//")) return "/portal"
  return value
}

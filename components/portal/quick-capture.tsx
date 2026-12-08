"use client"

import { useEffect, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type Capture = {
  id: string
  content: string
  category: string
  done: boolean
  created_at: string
}

const LOCAL_KEY = "rj-cc-captures"

export function QuickCapture() {
  const [content, setContent] = useState("")
  const [items, setItems] = useState<Capture[]>([])
  const [configured, setConfigured] = useState<boolean | null>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let cancel = false
    fetch("/api/captures", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((body: { configured?: boolean; captures?: Capture[] } | null) => {
        if (cancel || !body) return
        const remote = body.configured === true
        setConfigured(remote)
        setItems(remote ? body.captures ?? [] : readLocal())
      })
      .catch(() => {
        if (!cancel) {
          setConfigured(false)
          setItems(readLocal())
        }
      })
    return () => {
      cancel = true
    }
  }, [])

  async function add(event: FormEvent) {
    event.preventDefault()
    const text = content.trim()
    if (!text || pending) return
    setPending(true)
    if (configured === false) {
      setItems(rememberLocal(text, items))
      setContent("")
      setPending(false)
      return
    }
    const response = await fetch("/api/captures", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: text, category: "inbox" }),
    })
    const body = (await response.json().catch(() => null)) as { configured?: boolean; capture?: Capture } | null
    if (body?.configured === false || !response.ok) {
      setConfigured(false)
      setItems(rememberLocal(text, items))
      setContent("")
      setPending(false)
      return
    }
    if (body?.capture) setItems((current) => [body.capture as Capture, ...current])
    setContent("")
    setPending(false)
  }

  async function toggle(item: Capture) {
    const nextDone = !item.done
    setItems((current) => {
      const next = current.map((row) => (row.id === item.id ? { ...row, done: nextDone } : row))
      if (configured === false) writeLocal(next)
      return next
    })
    if (configured === false) return
    await fetch("/api/captures", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: item.id, done: nextDone }),
    })
  }

  return (
    <section className="widget p-4 sm:p-5 lg:col-span-5" aria-label="Quick capture">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[17px] font-semibold tracking-[-0.02em]">Quick capture</h3>
        <p className="text-[13px] text-[#A1A1AA]">{configured === false ? "On this browser for now" : "Inbox"}</p>
      </div>
      <form onSubmit={(event) => void add(event)} className="mt-3 flex items-center gap-2">
        <Input
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Jot it before it leaves"
          aria-label="Quick capture"
          className="h-12 border-0 bg-black/5 shadow-none"
          maxLength={280}
        />
        <Button type="submit" className="h-11 rounded-full px-4" disabled={pending}>
          Add
        </Button>
      </form>
      <ul className="mt-3 grid gap-2">
        {items.length === 0 ? <li className="text-[15px] text-[#6e6e73]">Nothing parked. Two seconds is enough.</li> : null}
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" className="flex min-h-11 w-full items-start gap-3 text-left" aria-pressed={item.done} onClick={() => void toggle(item)}>
              <span className={cn("mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[12px]", item.done ? "bg-[#F5F5F7] text-[#121214]" : "ring-1 ring-white/25")}>
                {item.done ? "✓" : ""}
              </span>
              <span className={cn("text-[15px] leading-6", item.done && "text-[#86868b] line-through")}>{item.content}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function rememberLocal(text: string, items: Capture[]) {
  const next = [{ id: crypto.randomUUID(), content: text, category: "inbox", done: false, created_at: new Date().toISOString() }, ...items].slice(0, 40)
  writeLocal(next)
  return next
}

function readLocal(): Capture[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]") as Capture[]
    return Array.isArray(parsed) ? parsed.slice(0, 40) : []
  } catch {
    return []
  }
}

function writeLocal(items: Capture[]) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 40)))
}

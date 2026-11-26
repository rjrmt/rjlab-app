"use client"

import Link from "next/link"
import { useState, type FormEvent, type ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"

import { HudFrame, PrivateVeil } from "@/components/hud-frame"
import { NewsPreview } from "@/components/portal/newspaper"
import { usePortal } from "@/components/portal/portal-provider"
import { RecoveryRing } from "@/components/portal/recovery-ring"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { HEALTH_SAMPLE_LABEL, healthOf } from "@/lib/health"
import { DATE_PICKS, MEAL_PICKS } from "@/lib/lifestyle"
import { greetingFor } from "@/lib/time"
import { ZoneClocks } from "@/components/zone-clocks"
import { cn } from "@/lib/utils"

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

export function Dashboard() {
  const portal = usePortal()
  const { state, privacy, weather } = portal
  const health = healthOf(state.health)
  const open = state.priorities.filter((item) => !item.done).slice(0, 3)
  const nextBlocks = state.schedule.slice(0, 4)
  const watches = state.activations.slice(0, 3)
  const workshop = state.queue.find((item) => item.lane === "workshop")
  const goal = state.savings.goal > 0 ? state.savings.goal : 1
  const ratio = Math.max(0, Math.min(1, state.savings.current / goal))

  return (
    <div className="mx-auto grid max-w-6xl gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {greetingFor(portal.now)}, RJ
          </h1>
          <p className="mt-1 text-sm text-white/55">Fort Lauderdale · one desk, clear sections</p>
        </div>
        <WeatherPill
          temp={weather?.ok ? Math.round(weather.tempF ?? 0) : null}
          summary={weather?.ok ? weather.summary : weather ? "Weather is quiet" : "Checking weather"}
        />
      </header>

      <ZoneClocks now={portal.now} />

      <Section title="Today & Focus" href="/portal/ops" action="Open ops">
        <div className="grid gap-3 lg:grid-cols-5">
          <HudFrame className="p-5 lg:col-span-3">
            <p className="text-sm font-medium">Now & next</p>
            <ul className="mt-4 grid gap-3">
              {open.length === 0 ? <li className="text-sm text-white/55">Nothing open. Capture one below.</li> : null}
              {open.map((item, index) => (
                <li key={item.id}>
                  <PrivateVeil on={privacy && item.sensitive}>
                    <button
                      type="button"
                      className="flex w-full items-start gap-3 text-left"
                      onClick={() => void portal.mutate({ action: "toggle-priority", id: item.id })}
                    >
                      <span className="nums mt-0.5 text-sm text-[#FFB347]">{index + 1}</span>
                      <span>
                        <span className="block text-base font-medium">{item.title}</span>
                        {item.detail ? <span className="mt-0.5 block text-sm text-white/50">{item.detail}</span> : null}
                      </span>
                    </button>
                  </PrivateVeil>
                </li>
              ))}
            </ul>
          </HudFrame>
          <HudFrame className="p-5 lg:col-span-2">
            <p className="text-sm font-medium">Timeline</p>
            <ol className="mt-4 grid gap-3">
              {nextBlocks.length === 0 ? <li className="text-sm text-white/55">No blocks today.</li> : null}
              {nextBlocks.map((item) => (
                <li key={item.id} className="grid grid-cols-[4.5rem_1fr] gap-2">
                  <span className="nums text-sm text-[#FFB347]">{item.time}</span>
                  <span>
                    <span className="block text-sm font-medium">{item.title}</span>
                    {item.place ? <span className="text-xs text-white/45">{item.place}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </HudFrame>
          <HudFrame className="p-5 lg:col-span-3">
            <p className="text-sm font-medium">Laly watches</p>
            <PrivateVeil on={privacy}>
              <ul className="mt-4 grid gap-3">
                {watches.length === 0 ? <li className="text-sm text-white/55">No active watches.</li> : null}
                {watches.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <span className="text-sm">{item.label}</span>
                    <span className="rounded-full bg-white/8 px-2.5 py-1 text-xs capitalize text-white/70">{item.status}</span>
                  </li>
                ))}
              </ul>
            </PrivateVeil>
          </HudFrame>
          <CaptureBar />
        </div>
      </Section>

      <Section title="Body, recovery & health" href="/portal/health" action="Open health">
        <Link href="/portal/health" className="widget block p-5 sm:p-6">
          <PrivateVeil on={privacy}>
            <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
              <RecoveryRing value={health.recovery} />
              <div>
                <p className="text-sm text-white/50">Recovery</p>
                <p className="mt-1 text-lg font-semibold">
                  {health.sample ? "Sample readiness" : "Today's readiness"}
                </p>
                <p className="mt-1 text-sm text-white/55">
                  Sleep {health.sleepHours ?? "—"}h · {health.steps?.toLocaleString("en-US") ?? "—"} steps
                </p>
              </div>
            </div>
          </PrivateVeil>
          {health.sample ? (
            <p className="mt-3 text-xs text-[#FFB347]">{HEALTH_SAMPLE_LABEL}</p>
          ) : null}
        </Link>
      </Section>

      <Section title="Lifestyle" href="/portal/lifestyle" action="Open lifestyle">
        <div className="grid gap-3 lg:grid-cols-2">
          <HudFrame className="p-5">
            <p className="text-sm font-medium">Meals</p>
            <ul className="mt-4 grid gap-3">
              {MEAL_PICKS.map((meal) => (
                <li key={meal.id}>
                  <p className="text-xs text-white/40">{meal.slot}</p>
                  <p className="text-sm font-medium">{meal.title}</p>
                </li>
              ))}
            </ul>
          </HudFrame>
          <HudFrame className="p-5">
            <p className="text-sm font-medium">Date night</p>
            <ul className="mt-4 grid gap-3">
              {DATE_PICKS.slice(0, 3).map((pick) => (
                <li key={pick.id}>
                  <p className="text-xs text-[#E056FD]">{pick.kind}</p>
                  <p className="text-sm font-medium">{pick.title}</p>
                </li>
              ))}
            </ul>
          </HudFrame>
        </div>
      </Section>

      <Section title="The Paper" href="/portal/news" action="Open the paper">
        <NewsPreview />
      </Section>

      <Section title="Ops, savings & lab" href="/portal/lab" action="Open lab">
        <div className="grid gap-3 lg:grid-cols-2">
          <HudFrame className="p-5">
            <p className="text-sm font-medium">Savings</p>
            <PrivateVeil on={privacy}>
              <p className="nums mt-3 text-3xl font-semibold">{money.format(state.savings.current)}</p>
              <p className="text-sm text-white/50">of {money.format(state.savings.goal)} · {state.savings.targetLabel}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#2DD4BF]" style={{ width: `${ratio * 100}%` }} />
              </div>
            </PrivateVeil>
          </HudFrame>
          <HudFrame className="p-5">
            <p className="text-sm font-medium">Workshop</p>
            {workshop ? (
              <>
                <p className="mt-3 text-lg font-semibold">{workshop.title}</p>
                <p className="mt-1 text-sm text-white/55">{workshop.when}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-white/55">No build queued.</p>
            )}
          </HudFrame>
        </div>
      </Section>

      <Section title="Games" href="/portal/games" action="Open games">
        <HudFrame className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-lg font-semibold">Laly Live</p>
            <p className="text-sm text-white/55">Play, TV Board, and Host Console.</p>
          </div>
          <Link href="/portal/games" className="inline-flex h-11 items-center rounded-full bg-[#F4EDE4] px-4 text-sm font-medium text-[#121218]">
            Open arcade
          </Link>
        </HudFrame>
      </Section>
    </div>
  )
}

function Section({
  title,
  href,
  action,
  children,
}: {
  title: string
  href: string
  action: string
  children: ReactNode
}) {
  return (
    <section className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight text-white/70">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-xs text-white/45">
          {action}
          <ArrowUpRight className="size-3.5" />
        </Link>
      </div>
      {children}
    </section>
  )
}

function WeatherPill({ temp, summary }: { temp: number | null; summary: string }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/6 px-3 py-2 backdrop-blur-xl">
      <span className="nums text-sm font-semibold text-[#FFB347]">{temp == null ? "—" : `${temp}°`}</span>
      <span className="text-sm text-white/70">{summary}</span>
    </div>
  )
}

function CaptureBar() {
  const portal = usePortal()
  const [title, setTitle] = useState("")
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim() || pending) return
    setPending(true)
    const ok = await portal.mutate({ action: "add-priority", title })
    if (ok) setTitle("")
    setPending(false)
  }

  return (
    <form onSubmit={submit} className={cn("widget flex items-center gap-2 p-2 lg:col-span-2")}>
      <Input
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Capture a priority"
        className="h-12 border-0 bg-transparent shadow-none"
        aria-label="Capture a priority"
      />
      <Button type="submit" className="h-11 rounded-full px-4" disabled={pending}>
        Add
      </Button>
    </form>
  )
}

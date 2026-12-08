"use client"

import Image from "next/image"
import Link from "next/link"
import { useState, type FormEvent, type ReactNode } from "react"
import { ArrowUpRight } from "lucide-react"

import { HudFrame, PrivateVeil } from "@/components/hud-frame"
import { NewsPreview } from "@/components/portal/newspaper"
import { QuickCapture } from "@/components/portal/quick-capture"
import { SoundtrackShelf } from "@/components/portal/soundtrack-shelf"
import { usePortal } from "@/components/portal/portal-provider"
import { RecoveryRing } from "@/components/portal/recovery-ring"
import { AmbientHero } from "@/components/visual/ambient-hero"
import { PhotoCard } from "@/components/visual/photo-card"
import { ART } from "@/lib/art"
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
    <div className="mx-auto grid min-w-0 max-w-6xl gap-8">
      <AmbientHero priority>
        <p className="text-sm font-medium text-[#6e6e73]">Fort Lauderdale</p>
        <h1 className="mt-1 max-w-xl text-4xl font-semibold tracking-[-0.04em] text-[#1d1d1f] sm:text-5xl">
          {greetingFor(portal.now)}, RJ
        </h1>
        <p className="mt-2 max-w-md text-sm text-[#6e6e73]">One desk. Clear sections. South Florida light.</p>
        <div className="mt-4">
          <WeatherPill
            temp={weather?.ok ? Math.round(weather.tempF ?? 0) : null}
            summary={weather?.ok ? weather.summary : weather ? "Weather is quiet" : "Checking weather"}
          />
        </div>
      </AmbientHero>

      <ZoneClocks now={portal.now} />

      <Section title="Today & Focus" href="/portal/ops" action="Open ops">
        <div className="grid gap-3 lg:grid-cols-5">
          <HudFrame className="p-5 lg:col-span-3">
            <p className="text-sm font-medium">Now & next</p>
            <ul className="mt-4 grid gap-3">
              {open.length === 0 ? <li className="text-sm text-[#6e6e73]">Nothing open. Capture one below.</li> : null}
              {open.map((item, index) => (
                <li key={item.id}>
                  <PrivateVeil on={privacy && item.sensitive}>
                    <button
                      type="button"
                      className="flex w-full items-start gap-3 text-left"
                      onClick={() => void portal.mutate({ action: "toggle-priority", id: item.id })}
                    >
                      <span className="nums mt-0.5 text-sm text-[#6e6e73]">{index + 1}</span>
                      <span>
                        <span className="block text-base font-medium">{item.title}</span>
                        {item.detail ? <span className="mt-0.5 block text-sm text-[#6e6e73]">{item.detail}</span> : null}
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
              {nextBlocks.length === 0 ? <li className="text-sm text-[#6e6e73]">No blocks today.</li> : null}
              {nextBlocks.map((item) => (
                <li key={item.id} className="grid grid-cols-[4.5rem_1fr] gap-2">
                  <span className="nums text-sm text-[#6e6e73]">{item.time}</span>
                  <span>
                    <span className="block text-sm font-medium">{item.title}</span>
                    {item.place ? <span className="text-xs text-[#86868b]">{item.place}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </HudFrame>
          <HudFrame className="p-5 lg:col-span-3">
            <p className="text-sm font-medium">Laly watches</p>
            <PrivateVeil on={privacy}>
              <ul className="mt-4 grid gap-3">
                {watches.length === 0 ? <li className="text-sm text-[#6e6e73]">No active watches.</li> : null}
                {watches.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <span className="text-sm">{item.label}</span>
                    <span className="rounded-full bg-black/5 px-2.5 py-1 text-xs capitalize text-[#6e6e73]">{item.status}</span>
                  </li>
                ))}
              </ul>
            </PrivateVeil>
          </HudFrame>
          <CaptureBar />
          <QuickCapture />
        </div>
      </Section>

      <Section title="Body, recovery & health" href="/portal/health" action="Open health">
        <Link href="/portal/health" className="relative block overflow-hidden rounded-[28px] ring-1 ring-white/15">
          <Image src={ART.recovery} alt="A calm stretch in soft light" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0F]/88 via-[#0B0B0F]/70 to-[#0B0B0F]/30" />
          <div className="relative p-5 sm:p-6">
          <PrivateVeil on={privacy}>
            <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-center">
              <RecoveryRing value={health.recovery} />
              <div>
                <p className="text-sm text-[#6e6e73]">Recovery</p>
                <p className="mt-1 text-lg font-semibold">
                  {health.sample ? "Sample readiness" : "Today's readiness"}
                </p>
                <p className="mt-1 text-sm text-[#6e6e73]">
                  Sleep {health.sleepHours ?? "—"}h · {health.steps?.toLocaleString("en-US") ?? "—"} steps
                </p>
              </div>
            </div>
          </PrivateVeil>
          {health.sample ? (
            <p className="mt-3 text-xs text-[#6e6e73]">{HEALTH_SAMPLE_LABEL}</p>
          ) : null}
          </div>
        </Link>
      </Section>

      <Section title="Lifestyle" href="/portal/lifestyle" action="Open lifestyle">
        <div className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
          {MEAL_PICKS.map((meal) => (
            <PhotoCard
              key={meal.id}
              src={meal.image}
              alt={meal.alt}
              eyebrow={meal.slot}
              title={meal.title}
              detail={meal.detail}
              tags={meal.tags}
              href="/portal/lifestyle"
              className="w-[260px] max-w-[78vw] shrink-0 snap-start"
              aspect="aspect-[4/5]"
            />
          ))}
          {DATE_PICKS.slice(0, 2).map((pick) => (
            <PhotoCard
              key={pick.id}
              src={pick.image}
              alt={pick.alt}
              eyebrow={pick.kind}
              title={pick.title}
              detail={pick.detail}
              href="/portal/lifestyle"
              className="w-[260px] max-w-[78vw] shrink-0 snap-start"
              aspect="aspect-[4/5]"
            />
          ))}
        </div>
      </Section>

      <Section title="Soundtracks" href="/portal/lifestyle#soundtracks" action="Open playlists">
        <SoundtrackShelf />
      </Section>

      <Section title="The Paper" href="/portal/news" action="Open the paper">
        <NewsPreview />
      </Section>

      <Section title="Ops, savings & lab" href="/portal/lab" action="Open lab">
        <PhotoCard
          src={ART.lab}
          alt="A laptop on a wooden desk"
          eyebrow="Workshop"
          title={workshop?.title ?? "The bench is clear"}
          detail={workshop ? workshop.when : "No build queued."}
          href="/portal/lab"
          aspect="aspect-[16/7]"
        />
        <div className="grid gap-3 lg:grid-cols-2">
          <HudFrame className="p-5">
            <p className="text-sm font-medium">Savings</p>
            <PrivateVeil on={privacy}>
              <p className="nums mt-3 text-3xl font-semibold">{money.format(state.savings.current)}</p>
              <p className="text-sm text-[#6e6e73]">of {money.format(state.savings.goal)} · {state.savings.targetLabel}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#0A84FF]" style={{ width: `${ratio * 100}%` }} />
              </div>
            </PrivateVeil>
          </HudFrame>
          <HudFrame className="p-5">
            <p className="text-sm font-medium">Workshop</p>
            {workshop ? (
              <>
                <p className="mt-3 text-lg font-semibold">{workshop.title}</p>
                <p className="mt-1 text-sm text-[#6e6e73]">{workshop.when}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-[#6e6e73]">No build queued.</p>
            )}
          </HudFrame>
        </div>
      </Section>

      <Section title="Games" href="/portal/games" action="Open games">
        <PhotoCard
          src={ART.arcade}
          alt="Stage lights and confetti over a crowd"
          eyebrow="Live room"
          title="Laly Live"
          detail="Play, TV Board, and Host Console."
          href="/portal/games"
          aspect="aspect-[16/7]"
        />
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
    <section className="grid min-w-0 gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight text-[#6e6e73]">{title}</h2>
        <Link href={href} className="inline-flex items-center gap-1 text-xs text-[#86868b]">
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
    <div className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-black/5 px-3 py-2 backdrop-blur-xl">
      <span className="nums text-sm font-semibold text-[#6e6e73]">{temp == null ? "—" : `${temp}°`}</span>
      <span className="text-sm text-[#6e6e73]">{summary}</span>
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

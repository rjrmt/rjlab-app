"use client"

import { Check } from "lucide-react"

import { HudFrame, Kicker, PrivateVeil, StatusDot } from "@/components/hud-frame"
import { Button } from "@/components/ui/button"
import type { PublicAlert, PublicWeather } from "@/lib/public-types"
import type { Activation, Priority, QueueItem, Savings, ScheduleBlock, WatchStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

const STATUS_CLASS: Record<WatchStatus, string> = {
  active: "border-white/15 text-white/70",
  watch: "border-amber-300/40 text-amber-100",
  hold: "border-rose-300/40 text-rose-100",
  clear: "border-emerald-300/40 text-emerald-100",
  shipped: "border-white/20 text-white/65",
}

export function PriorityBoard({
  items,
  privacy,
  onToggle,
}: {
  items: Priority[]
  privacy: boolean
  onToggle: (id: string) => void
}) {
  const open = items.filter((item) => !item.done).length
  return (
    <HudFrame className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <div>
          <Kicker>Today</Kicker>
          <h2 className="text-sm font-medium">Briefing priorities</h2>
        </div>
        <span className="font-mono text-[10px] tracking-[0.16em] text-white/45">{open} OPEN</span>
      </div>
      {items.length === 0 ? <p className="mt-3 text-sm text-white/55">Nothing queued.</p> : null}
      <ul className="mt-3 grid gap-2">
        {items.map((item) => (
          <li key={item.id} className="flex gap-2 border border-white/8 bg-black/20 p-2">
            <Button
              type="button"
              variant={item.done ? "default" : "outline"}
              className="size-11 shrink-0"
              aria-pressed={item.done}
              aria-label={item.sensitive && privacy ? "Toggle a private priority" : `Toggle ${item.title}`}
              onClick={() => onToggle(item.id)}
            >
              <Check />
            </Button>
            <PrivateVeil on={privacy && item.sensitive}>
              <p className={cn("text-sm leading-5", item.done && "text-white/40 line-through")}>{item.title}</p>
              {item.detail ? <p className="text-xs text-white/50">{item.detail}</p> : null}
              <p className="mt-1 font-mono text-[10px] tracking-[0.16em] text-white/35 uppercase">{item.source}</p>
            </PrivateVeil>
          </li>
        ))}
      </ul>
    </HudFrame>
  )
}

export function ScheduleBoard({ items }: { items: ScheduleBlock[] }) {
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker>Timeline</Kicker>
      <h2 className="text-sm font-medium">Today&apos;s schedule</h2>
      {items.length === 0 ? <p className="mt-3 text-sm text-white/55">No blocks on the timeline.</p> : null}
      <ol className="mt-3 grid gap-3">
        {items.map((item) => (
          <li key={item.id} className="grid grid-cols-[4.2rem_1fr] gap-2">
            <span className="font-mono text-xs text-amber-200/90">{item.time}</span>
            <span>
              <span className="block text-sm">{item.title}</span>
              {item.place ? <span className="text-xs text-white/45">{item.place}</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </HudFrame>
  )
}

export function WeatherBanner({
  weather,
  alerts,
}: {
  weather: PublicWeather | null
  alerts: PublicAlert[]
}) {
  const alert = alerts[0]
  return (
    <HudFrame className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <Kicker>Conditions</Kicker>
        <StatusDot live={Boolean(weather?.ok)} />
      </div>
      {weather?.ok ? (
        <p className="mt-2 text-sm">
          <span className="font-mono text-2xl tabular-nums">{Math.round(weather.tempF ?? 0)}°</span>
          <span className="ml-2 text-white/70">{weather.summary}</span>
        </p>
      ) : (
        <p className="mt-2 text-sm text-amber-100/80">Fort Lauderdale weather is quiet.</p>
      )}
      {alert ? (
        <p className="mt-2 text-sm text-amber-100">
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase">{alert.severity}</span>
          <span className="mt-1 block">{alert.headline}</span>
        </p>
      ) : (
        <p className="mt-2 text-xs text-white/50">No active NWS alert on the Fort Lauderdale point.</p>
      )}
    </HudFrame>
  )
}

export function LalyTile({ items, privacy }: { items: Activation[]; privacy: boolean }) {
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker tone="amber">Client board</Kicker>
      <h2 className="text-sm font-medium">Laly Ops & Watches</h2>
      <PrivateVeil on={privacy}>
        {items.length === 0 ? <p className="mt-3 text-sm text-white/55">No active watches.</p> : null}
        <ul className="mt-3 grid gap-2">
          {items.map((item) => (
            <li key={item.id} className="border border-white/8 p-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm">{item.label}</p>
                <span className={cn("border px-1.5 py-0.5 font-mono text-[10px] tracking-[0.14em] uppercase", STATUS_CLASS[item.status])}>
                  {item.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-white/55">
                {item.kind} · {item.deadline || "No deadline"}
              </p>
              {item.detail ? <p className="mt-1 text-xs text-white/45">{item.detail}</p> : null}
            </li>
          ))}
        </ul>
      </PrivateVeil>
    </HudFrame>
  )
}

export function SavingsTile({ savings, privacy }: { savings: Savings; privacy: boolean }) {
  const goal = savings.goal > 0 ? savings.goal : 1
  const ratio = Math.max(0, Math.min(1, savings.current / goal))
  const radius = 42
  const circumference = 2 * Math.PI * radius
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker>Runway</Kicker>
      <h2 className="text-sm font-medium">Savings tracker</h2>
      <PrivateVeil on={privacy}>
        <div className="mt-3 flex items-center gap-4">
          <svg viewBox="0 0 100 100" className="size-24 shrink-0" aria-hidden>
            <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(126,235,255,0.15)" strokeWidth="6" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              stroke="#3ee0a0"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${circumference * ratio} ${circumference}`}
              transform="rotate(-90 50 50)"
            />
            <text x="50" y="54" textAnchor="middle" fill="#e7eef2" fontSize="14" fontFamily="ui-monospace, monospace">
              {Math.round(ratio * 100)}%
            </text>
          </svg>
          <div>
            <p className="font-mono text-xl tabular-nums">{money.format(savings.current)}</p>
            <p className="text-xs text-white/55">of {money.format(savings.goal)}</p>
            <p className="mt-1 text-sm">{savings.targetLabel}</p>
            <p className="text-xs text-white/45">{savings.note}</p>
          </div>
        </div>
      </PrivateVeil>
    </HudFrame>
  )
}

export function LabTile({ items }: { items: QueueItem[] }) {
  const workshop = items.find((item) => item.lane === "workshop")
  const dates = items.filter((item) => item.lane === "date")
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker>Bench</Kicker>
      <h2 className="text-sm font-medium">Lab & Date Night</h2>
      <div className="mt-3 grid gap-3">
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-white/45">NEXT WORKSHOP</p>
          {workshop ? (
            <>
              <p className="text-sm">{workshop.title}</p>
              <p className="text-xs text-white/50">
                {workshop.when}
                {workshop.detail ? ` · ${workshop.detail}` : ""}
              </p>
            </>
          ) : (
            <p className="text-sm text-white/55">No build queued.</p>
          )}
        </div>
        <div>
          <p className="font-mono text-[10px] tracking-[0.18em] text-amber-100/70">SOUTH FLORIDA QUEUE</p>
          {dates.length === 0 ? <p className="text-sm text-white/55">Date night queue is empty.</p> : null}
          <ul className="mt-1 grid gap-1">
            {dates.map((item) => (
              <li key={item.id} className="text-sm">
                {item.title}
                <span className="ml-2 text-xs text-white/45">{item.when}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </HudFrame>
  )
}

export function NightClock({
  time,
  day,
  utc,
  headline,
}: {
  time: string
  day: string
  utc: string
  headline: string
}) {
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <p className="text-sm text-[#f0c2b4]/70">Fort Lauderdale · ET</p>
      <p className="nums mt-4 text-[clamp(4.5rem,16vw,8rem)] leading-none font-semibold text-[#ffb4a2]">{time}</p>
      <p className="mt-4 text-sm text-[#f0c2b4]/65">
        {day} · UTC {utc}
      </p>
      <p className="mt-10 max-w-md text-sm text-[#f0c2b4]/80">Sleep at 11:00 PM. This desk stays dim until 5:00 AM.</p>
      <p className="mt-6 max-w-xl text-sm text-[#ffb4a2]/85">Tomorrow · {headline}</p>
    </div>
  )
}

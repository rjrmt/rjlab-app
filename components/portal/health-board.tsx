"use client"

import { Check } from "lucide-react"

import { HEALTH_SAMPLE_LABEL, healthOf } from "@/lib/health"
import { PrivateVeil } from "@/components/hud-frame"
import { usePortal } from "@/components/portal/portal-provider"
import { RecoveryRing } from "@/components/portal/recovery-ring"
import { Button } from "@/components/ui/button"

export function HealthBoard() {
  const portal = usePortal()
  const health = healthOf(portal.state.health)
  const metrics = [
    { label: "Sleep", value: health.sleepHours == null ? "—" : `${health.sleepHours}h`, detail: health.sleepQuality || "Quality" },
    { label: "HRV", value: health.hrv == null ? "—" : `${Math.round(health.hrv)} ms`, detail: "Heart rate variability" },
    { label: "Resting HR", value: health.restingHr == null ? "—" : `${Math.round(health.restingHr)} bpm`, detail: "Overnight" },
    { label: "Strain", value: health.strain == null ? "—" : health.strain.toFixed(1), detail: "Day load" },
    { label: "Steps", value: health.steps == null ? "—" : health.steps.toLocaleString("en-US"), detail: "Today" },
  ]

  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Recovery</h1>
        <p className="mt-1 text-sm text-white/55">Whoop-style readiness. Apple Health can replace the sample later.</p>
      </header>
      {health.sample ? (
        <p className="rounded-[24px] border border-[#FFB347]/25 bg-[#FFB347]/10 px-4 py-3 text-sm text-[#FFD7A1]">
          {HEALTH_SAMPLE_LABEL}
        </p>
      ) : (
        <p className="text-sm text-white/50">{health.note || "Synced from the briefing webhook."}</p>
      )}
      <div className="widget grid gap-6 p-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <PrivateVeil on={portal.privacy}>
          <div className="flex items-center gap-5">
            <RecoveryRing value={health.recovery} size={148} />
            <div>
              <p className="text-sm text-white/50">Recovery</p>
              <p className="nums text-4xl font-semibold">{health.recovery == null ? "—" : `${Math.round(health.recovery)}%`}</p>
            </div>
          </div>
        </PrivateVeil>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {metrics.map((metric) => (
          <div key={metric.label} className="widget p-5">
            <p className="text-sm text-white/45">{metric.label}</p>
            <PrivateVeil on={portal.privacy}>
              <p className="nums mt-2 text-2xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-sm text-white/45">{metric.detail}</p>
            </PrivateVeil>
          </div>
        ))}
      </div>
      <section className="widget p-5">
        <h2 className="text-sm font-medium">Today&apos;s workout</h2>
        {health.sample ? <p className="mt-1 text-xs text-[#FFB347]">Sample plan. Check items off. A webhook can replace the list.</p> : null}
        <ul className="mt-4 grid gap-2">
          {health.workout.length === 0 ? <li className="text-sm text-white/55">No workout on the board.</li> : null}
          {health.workout.map((item) => (
            <li key={item.id} className="flex items-start gap-3 rounded-[22px] bg-white/4 p-3">
              <Button
                type="button"
                variant={item.done ? "default" : "outline"}
                className="size-11 shrink-0 rounded-full"
                aria-pressed={item.done}
                aria-label={`Toggle ${item.title}`}
                onClick={() => void portal.mutate({ action: "toggle-workout", id: item.id })}
              >
                <Check />
              </Button>
              <div>
                <p className={item.done ? "text-sm text-white/40 line-through" : "text-sm font-medium"}>{item.title}</p>
                {item.detail ? <p className="text-sm text-white/50">{item.detail}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

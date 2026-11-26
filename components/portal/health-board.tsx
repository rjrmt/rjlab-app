"use client"

import { useState, type ReactNode } from "react"

import { PrivateVeil } from "@/components/hud-frame"
import { usePortal } from "@/components/portal/portal-provider"
import { RecoveryRing } from "@/components/portal/recovery-ring"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { HEALTH_SAMPLE_LABEL, ZONE_PLAN, healthOf, sessionPlan } from "@/lib/health"
import type { SleepStages } from "@/lib/types"
import { cn } from "@/lib/utils"

export function HealthBoard() {
  const portal = usePortal()
  const health = healthOf(portal.state.health)
  const plan = sessionPlan(health)
  const zone = ZONE_PLAN[plan.zone]
  const [connect, setConnect] = useState(false)
  const stages = health.sleepStages

  return (
    <div className="whoop-stage mx-auto grid max-w-5xl gap-8 rounded-[32px] px-4 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">Health</p>
          <h1 className="mt-1 text-[34px] leading-none font-semibold tracking-[-0.03em] text-[#F5F5F7]">Today</h1>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="inline-flex h-8 items-center rounded-full bg-white/8 px-3 text-[11px] font-semibold tracking-[0.14em] text-[#D4D4D8] uppercase">
            {health.sample ? "Sample mode" : "Synced"}
          </span>
          {health.sample ? (
            <Button type="button" variant="outline" className="h-11 rounded-full px-4" onClick={() => setConnect(true)}>
              Connect Whoop
            </Button>
          ) : (
            <p className="text-[13px] text-[#A1A1AA]">Whoop numbers on this desk</p>
          )}
        </div>
      </header>

      {health.sample ? (
        <p className="rounded-2xl bg-[#FFE14A]/12 px-4 py-3 text-[15px] leading-6 text-[#FFE9A0]">{HEALTH_SAMPLE_LABEL}</p>
      ) : (
        <p className="text-[15px] text-[#A1A1AA]">{health.note || "Synced from the briefing webhook."}</p>
      )}

      <PrivateVeil on={portal.privacy}>
        <div className="grid grid-cols-3 gap-2 sm:gap-6">
          <Gauge
            label="Recovery"
            ring={
              <RecoveryRing
                value={health.recovery}
                display={health.recovery == null ? "—" : `${Math.round(health.recovery)}%`}
                className="h-auto w-full"
              />
            }
            detail={zone.title}
          />
          <Gauge
            label="Strain"
            ring={
              <RecoveryRing
                value={health.strain}
                max={21}
                color="#0093FF"
                display={health.strain == null ? "—" : health.strain.toFixed(1)}
                label="Strain"
                className="h-auto w-full"
              />
            }
            detail="0–21"
          />
          <Gauge
            label="Sleep Performance"
            ring={
              <RecoveryRing
                value={health.sleepPerformance}
                color="#C9D6FF"
                display={health.sleepPerformance == null ? "—" : `${Math.round(health.sleepPerformance)}%`}
                label="Sleep performance"
                className="h-auto w-full"
              />
            }
            detail={health.sleepQuality || "Overnight"}
          />
        </div>
      </PrivateVeil>

      <section aria-label="Recovery breakdown">
        <h2 className="text-[11px] font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">Breakdown</h2>
        <PrivateVeil on={portal.privacy}>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Vital label="HRV" value={health.hrv == null ? "—" : `${Math.round(health.hrv)}`} unit="ms" />
            <Vital label="RHR" value={health.restingHr == null ? "—" : `${Math.round(health.restingHr)}`} unit="bpm" />
            <Vital
              label="Respiratory Rate"
              value={health.respiratoryRate == null ? "—" : health.respiratoryRate.toFixed(1)}
              unit="rpm"
            />
          </div>
          <SleepStagesBar stages={stages} hours={health.sleepHours} />
        </PrivateVeil>
      </section>

      <section className="glass-card rounded-[28px] bg-[#101012] p-5 sm:p-6" aria-label="Adaptive workout program">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">Adaptive Workout Program</p>
            <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.03em]" style={{ color: zone.tone }}>
              {zone.title}
            </h2>
            <p className="mt-1 max-w-xl text-[15px] leading-6 text-[#D4D4D8]">{zone.note}</p>
          </div>
          <p className="text-[13px] text-[#A1A1AA]">{health.sample ? "Follows the recovery zone" : "Synced session"}</p>
        </div>
        <ul className="mt-5 grid gap-3">
          {plan.exercises.map((item) => {
            const doneCount = item.sets.filter(Boolean).length
            return (
              <li key={item.id} className="rounded-[22px] bg-white/4 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className={cn("text-[17px] font-semibold tracking-[-0.02em]", item.done && "text-white/55 line-through")}>
                    {item.title}
                  </h3>
                  <p className="nums text-[15px] text-[#F5F5F7]">
                    {item.sets.length} × {item.reps || "—"}
                  </p>
                </div>
                <p className="mt-1 text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">
                  {item.muscle || "General"}
                  {item.detail ? ` · ${item.detail}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={`${item.title} sets`}>
                  {item.sets.map((done, index) => (
                    <button
                      key={`${item.id}-${index}`}
                      type="button"
                      aria-pressed={done}
                      aria-label={`${item.title} set ${index + 1} of ${item.sets.length}`}
                      className={cn(
                        "grid size-11 place-items-center rounded-full text-[15px] font-semibold",
                        done ? "bg-[#F5F5F7] text-[#121214]" : "bg-white/8 text-[#F5F5F7] ring-1 ring-white/15",
                      )}
                      onClick={() => void portal.mutate({ action: "toggle-set", id: item.id, index })}
                    >
                      {index + 1}
                    </button>
                  ))}
                  <span className="self-center pl-1 text-[13px] text-[#A1A1AA]">
                    {doneCount}/{item.sets.length}
                  </span>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <Dialog open={connect} onOpenChange={setConnect}>
        <DialogContent className="bg-[#121214] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-[22px] tracking-[-0.03em]">Connect Whoop</DialogTitle>
            <DialogDescription className="text-[15px] leading-6 text-[#D4D4D8]">
              Whoop is not linked. The rings on this page are a labeled sample. Send a health object to the briefing webhook and the sample badge clears.
            </DialogDescription>
          </DialogHeader>
          <Button type="button" className="h-11 rounded-full" onClick={() => setConnect(false)}>
            Keep sample mode
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Gauge({ label, detail, ring }: { label: string; detail: string; ring: ReactNode }) {
  return (
    <div className="grid justify-items-center gap-2 text-center">
      <div className="w-full max-w-[148px]">{ring}</div>
      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A1A1AA] uppercase">{label}</p>
      <p className="text-[13px] text-[#D4D4D8]">{detail}</p>
    </div>
  )
}

function Vital({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className="rounded-[22px] bg-white/4 px-4 py-4">
      <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">{label}</p>
      <p className="nums mt-2 text-[28px] leading-none font-semibold tracking-[-0.03em] text-[#F5F5F7]">
        {value}
        <span className="ml-1 text-[13px] font-medium text-[#A1A1AA]">{unit}</span>
      </p>
    </div>
  )
}

const STAGE_TONES = [
  { key: "rem", label: "REM", color: "#8B7CFF" },
  { key: "deep", label: "Deep", color: "#3D6BFF" },
  { key: "light", label: "Light", color: "#9DB4FF" },
  { key: "awake", label: "Awake", color: "#F5F5F7" },
] as const

function SleepStagesBar({ stages, hours }: { stages: SleepStages | null; hours: number | null }) {
  const total = stages ? stages.rem + stages.deep + stages.light + stages.awake : 0
  return (
    <div className="mt-3 rounded-[22px] bg-white/4 px-4 py-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">Sleep stages</p>
        <p className="nums text-[13px] text-[#D4D4D8]">{hours == null ? "—" : `${hours}h in bed`}</p>
      </div>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white/8" aria-hidden>
        {stages && total > 0
          ? STAGE_TONES.map((stage) => (
              <span key={stage.key} style={{ width: `${(stages[stage.key] / total) * 100}%`, background: stage.color }} />
            ))
          : null}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STAGE_TONES.map((stage) => (
          <li key={stage.key} className="text-[13px] text-[#D4D4D8]">
            <span className="mr-2 inline-block size-2 rounded-full" style={{ background: stage.color }} />
            {stage.label}
            <span className="nums ml-2 text-[#F5F5F7]">{stages ? `${stages[stage.key].toFixed(1)}h` : "—"}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

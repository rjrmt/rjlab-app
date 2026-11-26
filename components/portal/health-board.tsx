"use client"

import { useEffect, useState, type ReactNode } from "react"

import { PrivateVeil } from "@/components/hud-frame"
import { usePortal } from "@/components/portal/portal-provider"
import { RecoveryRing } from "@/components/portal/recovery-ring"
import { TrainingBoard } from "@/components/portal/training-board"
import { Button } from "@/components/ui/button"
import { HEALTH_SAMPLE_LABEL, ZONE_PLAN, healthOf, recoveryZone } from "@/lib/health"
import type { SleepStages } from "@/lib/types"

type WhoopDaily = {
  day: string
  recovery_score: number | null
  hrv_ms: number | null
  resting_hr: number | null
  sleep_perf: number | null
  sleep_hours: number | null
  strain: number | null
  raw: { respiratoryRate?: number | null; sleepStages?: SleepStages | null } | null
}

export function HealthBoard({
  whoopNotice,
  whoopReason,
  whoopRefresh,
}: {
  whoopNotice?: string
  whoopReason?: string
  whoopRefresh?: "missing"
}) {
  const portal = usePortal()
  const health = healthOf(portal.state.health)
  const [whoop, setWhoop] = useState<{ configured: boolean; whoop: boolean; connected: boolean; refreshable?: boolean; daily: WhoopDaily | null } | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let cancel = false
    fetch("/api/whoop/sync", { cache: "no-store" })
      .then(async (response) => (response.ok ? response.json() : null))
      .then((body) => {
        if (!cancel && body) setWhoop(body)
      })
      .catch(() => undefined)
    return () => {
      cancel = true
    }
  }, [])

  const daily = whoop?.daily && whoop.daily.recovery_score != null ? whoop.daily : null
  const recovery = daily ? daily.recovery_score : health.recovery
  const strain = daily ? daily.strain : health.strain
  const sleepPerformance = daily ? daily.sleep_perf : health.sleepPerformance
  const hrv = daily ? daily.hrv_ms : health.hrv
  const resting = daily ? daily.resting_hr : health.restingHr
  const sleepHours = daily ? daily.sleep_hours : health.sleepHours
  const respiratory = daily?.raw?.respiratoryRate ?? health.respiratoryRate
  const stages = daily?.raw?.sleepStages ?? health.sleepStages
  const zone = ZONE_PLAN[recoveryZone(recovery)]
  const live = Boolean(daily)
  const reauth = whoop?.connected ? whoop.refreshable === false : whoopRefresh === "missing"

  async function syncWhoop() {
    setBusy(true)
    const response = await fetch("/api/whoop/sync", { method: "POST" })
    const body = (await response.json().catch(() => null)) as typeof whoop
    if (body) setWhoop(body)
    setBusy(false)
  }

  async function disconnectWhoop() {
    setBusy(true)
    await fetch("/api/whoop/disconnect", { method: "POST" })
    setWhoop((current) => (current ? { ...current, connected: false, daily: null } : current))
    setBusy(false)
  }

  return (
    <div className="whoop-stage mx-auto grid max-w-5xl gap-8 rounded-[32px] px-4 py-6 sm:px-8 sm:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#A1A1AA] uppercase">Health</p>
          <h1 className="mt-1 text-[34px] leading-none font-semibold tracking-[-0.03em] text-[#F5F5F7]">Today</h1>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span className="inline-flex h-8 items-center rounded-full bg-white/8 px-3 text-[11px] font-semibold tracking-[0.14em] text-[#D4D4D8] uppercase">
            {live ? `Whoop · ${daily?.day}` : health.sample ? "Sample mode" : "Synced"}
          </span>
          <div className="flex flex-wrap gap-2">
            {whoop?.connected ? (
              <>
                <Button type="button" variant="outline" className="h-11 rounded-full px-4" disabled={busy} onClick={() => void syncWhoop()}>
                  Sync now
                </Button>
                <Button type="button" variant="ghost" className="h-11 rounded-full px-4" disabled={busy} onClick={() => void disconnectWhoop()}>
                  Disconnect
                </Button>
              </>
            ) : (
              <Button nativeButton={false} variant="outline" className="h-11 rounded-full px-4" render={<a href="/api/whoop/connect" />}>
                Connect Whoop
              </Button>
            )}
          </div>
        </div>
      </header>

      {whoopNotice === "setup" ? (
        <p className="rounded-2xl bg-white/6 px-4 py-3 text-[15px] leading-6 text-[#D4D4D8]">
          Whoop is not configured yet. Add WHOOP_CLIENT_ID and WHOOP_CLIENT_SECRET, then connect.
        </p>
      ) : null}
      {whoopNotice === "connected" ? (
        <p className="rounded-2xl bg-[#00E38C]/12 px-4 py-3 text-[15px] leading-6 text-[#B8F5D8]">Whoop is connected.</p>
      ) : null}
      {reauth ? <p className="text-[13px] leading-5 text-[#A1A1AA]">Connected — re-authenticate when session expires.</p> : null}
      {whoopNotice === "error" ? (
        <p className="rounded-2xl bg-[#FF4D4D]/12 px-4 py-3 text-[15px] leading-6 text-[#FFD0D0]">{whoopErrorCopy(whoopReason)}</p>
      ) : null}
      {!live && health.sample ? (
        <p className="rounded-2xl bg-[#FFE14A]/12 px-4 py-3 text-[15px] leading-6 text-[#FFE9A0]">{HEALTH_SAMPLE_LABEL}</p>
      ) : null}
      {!live && !health.sample ? <p className="text-[15px] text-[#A1A1AA]">{health.note || "Synced from the briefing webhook."}</p> : null}

      <PrivateVeil on={portal.privacy}>
        <div className="grid grid-cols-3 gap-2 sm:gap-6">
          <Gauge
            label="Recovery"
            ring={
              <RecoveryRing
                value={recovery}
                display={recovery == null ? "—" : `${Math.round(recovery)}%`}
                className="h-auto w-full"
              />
            }
            detail={zone.title}
          />
          <Gauge
            label="Strain"
            ring={
              <RecoveryRing
                value={strain}
                max={21}
                color="#0093FF"
                display={strain == null ? "—" : strain.toFixed(1)}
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
                value={sleepPerformance}
                color="#C9D6FF"
                display={sleepPerformance == null ? "—" : `${Math.round(sleepPerformance)}%`}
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
            <Vital label="HRV" value={hrv == null ? "—" : `${Math.round(hrv)}`} unit="ms" />
            <Vital label="RHR" value={resting == null ? "—" : `${Math.round(resting)}`} unit="bpm" />
            <Vital label="Respiratory Rate" value={respiratory == null ? "—" : respiratory.toFixed(1)} unit="rpm" />
          </div>
          <SleepStagesBar stages={stages} hours={sleepHours} />
        </PrivateVeil>
      </section>

      <TrainingBoard recovery={recovery} />
    </div>
  )
}

function whoopErrorCopy(reason: string | undefined): string {
  switch (reason) {
    case "state_mismatch":
      return "The Whoop return didn't match this browser. Connect again."
    case "missing_code":
      return "Whoop didn't return an authorization code."
    case "token_exchange_failed":
      return "Whoop refused the token exchange. Check the redirect URL and client secret."
    case "save_failed":
      return "Whoop authorized, but the desk couldn't store the connection."
    case "invalid_scope":
      return "Whoop rejected a requested permission."
    case "access_denied":
      return "Whoop access was denied."
    default:
      return "Whoop did not connect. Check the redirect URL, the client secret, and the database key."
  }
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

import type { HealthState } from "@/lib/types"

export const HEALTH_SAMPLE_LABEL = "Sample · Ready for Apple Health / Whoop sync"

export const SAMPLE_HEALTH: HealthState = {
  sample: true,
  recovery: 72,
  sleepHours: 7.4,
  sleepQuality: "Restorative",
  hrv: 62,
  restingHr: 54,
  strain: 8.6,
  steps: 6400,
  note: HEALTH_SAMPLE_LABEL,
  workout: [
    {
      id: "w-walk",
      title: "Zone 2 walk",
      detail: "35 minutes. Easy pace. Beach or neighborhood.",
      done: false,
    },
    {
      id: "w-push",
      title: "Push strength",
      detail: "3 rounds. Light load. Stop while the form is clean.",
      done: false,
    },
    {
      id: "w-down",
      title: "Wind-down stretch",
      detail: "8 minutes before the 11:00 PM sleep line.",
      done: false,
    },
  ],
}

export function healthOf(health: HealthState | undefined): HealthState {
  if (!health || typeof health.sample !== "boolean" || !Array.isArray(health.workout)) {
    return {
      ...SAMPLE_HEALTH,
      workout: SAMPLE_HEALTH.workout.map((item) => ({ ...item })),
    }
  }
  return health
}

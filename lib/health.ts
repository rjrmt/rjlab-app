import type { HealthState, WorkoutItem } from "@/lib/types"

export const HEALTH_SAMPLE_LABEL = "Sample · Ready for Apple Health / Whoop sync"

export type RecoveryZone = "green" | "yellow" | "red"

export function recoveryZone(value: number | null): RecoveryZone {
  if (value != null && value >= 67) return "green"
  if (value != null && value >= 34) return "yellow"
  return "red"
}

export const ZONE_PLAN: Record<RecoveryZone, { title: string; note: string; tone: string }> = {
  green: { title: "Full Session", note: "Recovery is high. Take the planned work.", tone: "#00E38C" },
  yellow: { title: "Moderate / Technique", note: "Stay crisp. Leave a rep in reserve.", tone: "#FFE14A" },
  red: { title: "Active Recovery & Mobility", note: "Move easy. Protect tomorrow.", tone: "#FF5A5A" },
}

function sets(count: number): boolean[] {
  return Array.from({ length: count }, () => false)
}

export const ZONE_PROGRAM: Record<RecoveryZone, WorkoutItem[]> = {
  green: [
    { id: "g-push", title: "Dumbbell press", detail: "Full range. Stop with one clean rep left.", done: false, muscle: "Chest", reps: "6", sets: sets(4) },
    { id: "g-row", title: "Chest-supported row", detail: "Pause at the top.", done: false, muscle: "Back", reps: "8", sets: sets(4) },
    { id: "g-squat", title: "Goblet squat", detail: "Heels down. Even pace.", done: false, muscle: "Legs", reps: "8", sets: sets(4) },
    { id: "g-carry", title: "Farmer carry", detail: "Tall spine. Short steps.", done: false, muscle: "Full body", reps: "40 m", sets: sets(3) },
  ],
  yellow: [
    { id: "y-push", title: "Tempo push-up", detail: "Three seconds down.", done: false, muscle: "Chest", reps: "8", sets: sets(3) },
    { id: "y-split", title: "Split squat", detail: "Technique over load.", done: false, muscle: "Legs", reps: "6 / side", sets: sets(3) },
    { id: "y-face", title: "Face pull", detail: "Elbows high. Easy band.", done: false, muscle: "Shoulders", reps: "12", sets: sets(3) },
  ],
  red: [
    { id: "r-breath", title: "Cat-cow", detail: "Slow breath. No strain.", done: false, muscle: "Spine", reps: "8", sets: sets(2) },
    { id: "r-hip", title: "Hip opener", detail: "Hold, then switch.", done: false, muscle: "Hips", reps: "40 s", sets: sets(2) },
    { id: "r-walk", title: "Easy walk", detail: "Conversation pace.", done: false, muscle: "Zone 1", reps: "20 min", sets: sets(1) },
  ],
}

export const SAMPLE_HEALTH: HealthState = {
  sample: true,
  recovery: 72,
  sleepHours: 7.4,
  sleepQuality: "Restorative",
  sleepPerformance: 86,
  respiratoryRate: 14.8,
  sleepStages: { rem: 1.6, deep: 1.3, light: 3.9, awake: 0.6 },
  hrv: 62,
  restingHr: 54,
  strain: 8.6,
  steps: 6400,
  note: HEALTH_SAMPLE_LABEL,
  workout: ZONE_PROGRAM.green.map((item) => ({ ...item, sets: [...item.sets] })),
}

export function normalizeWorkout(item: Partial<WorkoutItem> & { title?: string; id?: string }): WorkoutItem {
  const sets = Array.isArray(item.sets) && item.sets.length > 0 ? item.sets.map(Boolean).slice(0, 8) : [false, false, false]
  return {
    id: item.id || "set",
    title: item.title || "Exercise",
    detail: item.detail || "",
    muscle: item.muscle || "",
    reps: item.reps || "",
    sets,
    done: Boolean(item.done) || sets.every(Boolean),
  }
}

export function healthOf(health: HealthState | undefined): HealthState {
  if (!health || typeof health.sample !== "boolean" || !Array.isArray(health.workout)) {
    return {
      ...SAMPLE_HEALTH,
      sleepStages: SAMPLE_HEALTH.sleepStages ? { ...SAMPLE_HEALTH.sleepStages } : null,
      workout: SAMPLE_HEALTH.workout.map((item) => ({ ...item, sets: [...item.sets] })),
    }
  }
  return {
    ...health,
    sleepPerformance: health.sleepPerformance ?? (health.sample ? SAMPLE_HEALTH.sleepPerformance : null),
    respiratoryRate: health.respiratoryRate ?? (health.sample ? SAMPLE_HEALTH.respiratoryRate : null),
    sleepStages: health.sleepStages ?? (health.sample && SAMPLE_HEALTH.sleepStages ? { ...SAMPLE_HEALTH.sleepStages } : null),
    workout: health.workout.map((item) => normalizeWorkout(item)),
  }
}

export function sessionPlan(health: HealthState): { zone: RecoveryZone; exercises: WorkoutItem[] } {
  const zone = recoveryZone(health.recovery)
  if (!health.sample && health.workout.length > 0) {
    return { zone, exercises: health.workout.map((item) => normalizeWorkout(item)) }
  }
  const exercises = ZONE_PROGRAM[zone].map((template) => {
    const saved = health.workout.find((item) => item.id === template.id)
    if (!saved) return { ...template, sets: [...template.sets] }
    const normalized = normalizeWorkout(saved)
    const sets = normalized.sets.length === template.sets.length ? normalized.sets : [...template.sets]
    return { ...template, sets, done: sets.every(Boolean) }
  })
  return { zone, exercises }
}

export function findProgramExercise(id: string): WorkoutItem | null {
  for (const zone of ["green", "yellow", "red"] as const) {
    const match = ZONE_PROGRAM[zone].find((item) => item.id === id)
    if (match) return { ...match, sets: [...match.sets] }
  }
  return null
}

import { exerciseById } from "@/lib/exercises"
import { recoveryZone, type RecoveryZone } from "@/lib/health"

export type ProgramSlug = "full-body" | "phul" | "minimalist"

export type MovementSeed = {
  exerciseId: string
  sets: number
  reps: string
  alternates: string[]
}

export type ProgramDay = {
  key: string
  title: string
  rest: boolean
  movements: MovementSeed[]
}

export const PROGRAM_CHOICES: { slug: ProgramSlug; name: string; blurb: string }[] = [
  { slug: "full-body", name: "3-Day Full Body", blurb: "Default. Push, pull, and legs three ways." },
  { slug: "phul", name: "4-Day Upper/Lower", blurb: "PHUL. Power days, then hypertrophy." },
  { slug: "minimalist", name: "30-Min Minimalist", blurb: "One short session. Same shape every day." },
]

const FULL: ProgramDay[] = [
  {
    key: "full-a",
    title: "Full Body A",
    rest: false,
    movements: [
      { exerciseId: "Barbell_Bench_Press_-_Medium_Grip", sets: 4, reps: "6", alternates: ["Dumbbell_Bench_Press", "Pushups"] },
      { exerciseId: "Bent_Over_Barbell_Row", sets: 4, reps: "8", alternates: ["One-Arm_Dumbbell_Row", "Inverted_Row"] },
      { exerciseId: "Barbell_Squat", sets: 4, reps: "6", alternates: ["Goblet_Squat", "Bodyweight_Squat"] },
      { exerciseId: "Romanian_Deadlift", sets: 3, reps: "8", alternates: ["Stiff-Legged_Dumbbell_Deadlift"] },
      { exerciseId: "Plank", sets: 3, reps: "30 s", alternates: ["Dead_Bug"] },
    ],
  },
  {
    key: "full-b",
    title: "Full Body B",
    rest: false,
    movements: [
      { exerciseId: "Barbell_Shoulder_Press", sets: 4, reps: "6", alternates: ["Dumbbell_Shoulder_Press"] },
      { exerciseId: "Pullups", sets: 4, reps: "6", alternates: ["Chin-Up", "Full_Range-Of-Motion_Lat_Pulldown"] },
      { exerciseId: "Front_Squat_Clean_Grip", sets: 4, reps: "6", alternates: ["Goblet_Squat", "Barbell_Squat"] },
      { exerciseId: "Barbell_Hip_Thrust", sets: 3, reps: "10", alternates: ["Butt_Lift_Bridge"] },
      { exerciseId: "Dead_Bug", sets: 3, reps: "8", alternates: ["Plank"] },
    ],
  },
  {
    key: "full-c",
    title: "Full Body C",
    rest: false,
    movements: [
      { exerciseId: "Incline_Dumbbell_Press", sets: 4, reps: "8", alternates: ["Incline_Push-Up", "Dumbbell_Bench_Press"] },
      { exerciseId: "Seated_Cable_Rows", sets: 4, reps: "10", alternates: ["One-Arm_Dumbbell_Row", "Inverted_Row"] },
      { exerciseId: "Dumbbell_Lunges", sets: 3, reps: "8 / side", alternates: ["Barbell_Walking_Lunge", "Goblet_Squat"] },
      { exerciseId: "Lying_Leg_Curls", sets: 3, reps: "10", alternates: ["Romanian_Deadlift"] },
      { exerciseId: "Plank", sets: 3, reps: "30 s", alternates: ["Dead_Bug"] },
    ],
  },
]

const PHUL: ProgramDay[] = [
  {
    key: "upper-power",
    title: "Upper Power",
    rest: false,
    movements: [
      { exerciseId: "Barbell_Bench_Press_-_Medium_Grip", sets: 4, reps: "5", alternates: ["Dumbbell_Bench_Press", "Pushups"] },
      { exerciseId: "Bent_Over_Barbell_Row", sets: 4, reps: "5", alternates: ["One-Arm_Dumbbell_Row", "Inverted_Row"] },
      { exerciseId: "Barbell_Shoulder_Press", sets: 3, reps: "6", alternates: ["Dumbbell_Shoulder_Press"] },
      { exerciseId: "Pullups", sets: 3, reps: "6", alternates: ["Chin-Up", "Full_Range-Of-Motion_Lat_Pulldown"] },
      { exerciseId: "Barbell_Curl", sets: 3, reps: "8", alternates: ["Dumbbell_One-Arm_Triceps_Extension"] },
      { exerciseId: "Bench_Dips", sets: 3, reps: "8", alternates: ["Dumbbell_One-Arm_Triceps_Extension"] },
    ],
  },
  {
    key: "lower-power",
    title: "Lower Power",
    rest: false,
    movements: [
      { exerciseId: "Barbell_Squat", sets: 4, reps: "5", alternates: ["Goblet_Squat", "Front_Squat_Clean_Grip"] },
      { exerciseId: "Romanian_Deadlift", sets: 4, reps: "6", alternates: ["Stiff-Legged_Dumbbell_Deadlift"] },
      { exerciseId: "Leg_Press", sets: 3, reps: "8", alternates: ["Dumbbell_Lunges", "Goblet_Squat"] },
      { exerciseId: "Lying_Leg_Curls", sets: 3, reps: "8", alternates: ["Romanian_Deadlift"] },
      { exerciseId: "Seated_Calf_Raise", sets: 3, reps: "12", alternates: ["Calf_Raise_On_A_Dumbbell"] },
      { exerciseId: "Plank", sets: 3, reps: "30 s", alternates: ["Dead_Bug"] },
    ],
  },
  {
    key: "rest",
    title: "Rest",
    rest: true,
    movements: [
      { exerciseId: "Bodyweight_Squat", sets: 2, reps: "10", alternates: ["Goblet_Squat"] },
      { exerciseId: "Butt_Lift_Bridge", sets: 2, reps: "10", alternates: ["Barbell_Hip_Thrust"] },
      { exerciseId: "Dead_Bug", sets: 2, reps: "6", alternates: ["Plank"] },
    ],
  },
  {
    key: "upper-hyper",
    title: "Upper Hypertrophy",
    rest: false,
    movements: [
      { exerciseId: "Incline_Dumbbell_Press", sets: 4, reps: "10", alternates: ["Incline_Push-Up", "Dumbbell_Bench_Press"] },
      { exerciseId: "Seated_Cable_Rows", sets: 4, reps: "10", alternates: ["One-Arm_Dumbbell_Row", "Inverted_Row"] },
      { exerciseId: "Side_Lateral_Raise", sets: 3, reps: "12", alternates: ["Dumbbell_Shoulder_Press"] },
      { exerciseId: "Face_Pull", sets: 3, reps: "15", alternates: ["Inverted_Row"] },
      { exerciseId: "Dumbbell_Shoulder_Press", sets: 3, reps: "10", alternates: ["Barbell_Shoulder_Press"] },
      { exerciseId: "Bench_Dips", sets: 3, reps: "12", alternates: ["Pushups"] },
    ],
  },
  {
    key: "lower-hyper",
    title: "Lower Hypertrophy",
    rest: false,
    movements: [
      { exerciseId: "Front_Squat_Clean_Grip", sets: 4, reps: "10", alternates: ["Goblet_Squat", "Barbell_Squat"] },
      { exerciseId: "Barbell_Walking_Lunge", sets: 3, reps: "10 / side", alternates: ["Dumbbell_Lunges"] },
      { exerciseId: "Barbell_Hip_Thrust", sets: 3, reps: "12", alternates: ["Butt_Lift_Bridge"] },
      { exerciseId: "Lying_Leg_Curls", sets: 3, reps: "12", alternates: ["Stiff-Legged_Dumbbell_Deadlift"] },
      { exerciseId: "Calf_Raise_On_A_Dumbbell", sets: 3, reps: "15", alternates: ["Seated_Calf_Raise"] },
      { exerciseId: "Dead_Bug", sets: 3, reps: "10", alternates: ["Plank"] },
    ],
  },
]

const MINIMAL: ProgramDay[] = [
  {
    key: "short",
    title: "30-Min Minimalist",
    rest: false,
    movements: [
      { exerciseId: "Goblet_Squat", sets: 3, reps: "8", alternates: ["Bodyweight_Squat", "Barbell_Squat"] },
      { exerciseId: "Pushups", sets: 3, reps: "8", alternates: ["Incline_Push-Up", "Dumbbell_Bench_Press"] },
      { exerciseId: "One-Arm_Dumbbell_Row", sets: 3, reps: "8 / side", alternates: ["Inverted_Row", "Bent_Over_Barbell_Row"] },
      { exerciseId: "Stiff-Legged_Dumbbell_Deadlift", sets: 2, reps: "8", alternates: ["Romanian_Deadlift"] },
      { exerciseId: "Plank", sets: 2, reps: "30 s", alternates: ["Dead_Bug"] },
    ],
  },
]

const REST: ProgramDay = {
  key: "rest",
  title: "Rest",
  rest: true,
  movements: [
    { exerciseId: "Bodyweight_Squat", sets: 2, reps: "10", alternates: ["Goblet_Squat"] },
    { exerciseId: "Butt_Lift_Bridge", sets: 2, reps: "10", alternates: ["Barbell_Hip_Thrust"] },
    { exerciseId: "Dead_Bug", sets: 2, reps: "6", alternates: ["Plank"] },
  ],
}

const PHUL_BY_WEEKDAY = [2, 0, 1, 2, 3, 4, 2]
const FULL_BY_WEEKDAY = [-1, 0, -1, 1, -1, 2, -1]

export function isProgramSlug(value: string): value is ProgramSlug {
  return value === "full-body" || value === "phul" || value === "minimalist"
}

export function programDay(slug: ProgramSlug, weekday: number): ProgramDay {
  if (slug === "minimalist") return MINIMAL[0]
  if (slug === "phul") return PHUL[PHUL_BY_WEEKDAY[weekday] ?? 2]
  const index = FULL_BY_WEEKDAY[weekday] ?? -1
  return index < 0 ? REST : FULL[index]
}

export function setsFor(base: number, zone: RecoveryZone): number {
  if (zone === "green") return base
  if (zone === "yellow") return Math.max(2, base - 1)
  return base >= 4 ? 2 : 1
}

const CUE: Record<RecoveryZone, string> = {
  green: "Full session.",
  yellow: "Leave a rep in reserve.",
  red: "Light load. Smooth reps.",
}

export type ResolvedMovement = {
  exerciseId: string
  name: string
  muscle: string
  equipment: string | null
  sets: number
  reps: string
  cue: string
  alternates: { id: string; name: string }[]
  instructions: string[]
}

export function resolveSession(slug: ProgramSlug, weekday: number, recovery: number | null): {
  zone: RecoveryZone
  day: ProgramDay
  movements: ResolvedMovement[]
} {
  const zone = recoveryZone(recovery)
  const day = programDay(slug, weekday)
  const movements = day.movements.flatMap((seed) => {
    const exercise = exerciseById(seed.exerciseId)
    if (!exercise) return []
    const alternates = seed.alternates.flatMap((id) => {
      const alt = exerciseById(id)
      return alt ? [{ id: alt.id, name: alt.name }] : []
    })
    return [
      {
        exerciseId: exercise.id,
        name: exercise.name,
        muscle: exercise.primary_muscles[0] || "general",
        equipment: exercise.equipment,
        sets: setsFor(seed.sets, zone),
        reps: seed.reps,
        cue: CUE[zone],
        alternates,
        instructions: exercise.instructions.slice(0, 4),
      },
    ]
  })
  return { zone, day, movements }
}

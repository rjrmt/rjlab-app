export type BotName = "neo" | "ops" | "ace" | "system" | "rj"

export type Priority = {
  id: string
  title: string
  detail: string
  done: boolean
  sensitive: boolean
  source: BotName
}

export type ScheduleBlock = {
  id: string
  time: string
  title: string
  place: string
}

export type WatchStatus = "active" | "watch" | "hold" | "clear" | "shipped"

export type Activation = {
  id: string
  label: string
  kind: "activation" | "deadline" | "shipment"
  status: WatchStatus
  deadline: string
  detail: string
}

export type Savings = {
  goal: number
  current: number
  targetLabel: string
  note: string
}

export type QueueItem = {
  id: string
  lane: "workshop" | "date"
  title: string
  when: string
  detail: string
}

export type FeedItem = {
  id: string
  bot: BotName
  message: string
  at: string
}

export type NoteItem = {
  id: string
  text: string
  at: string
}

export type PinnedGame = {
  id: string
  title: string
  href: string
  note: string
}

export type SleepStages = {
  rem: number
  deep: number
  light: number
  awake: number
}

export type WorkoutItem = {
  id: string
  title: string
  detail: string
  done: boolean
  muscle: string
  reps: string
  sets: boolean[]
}

export type HealthState = {
  sample: boolean
  recovery: number | null
  sleepHours: number | null
  sleepQuality: string
  sleepPerformance: number | null
  respiratoryRate: number | null
  sleepStages: SleepStages | null
  hrv: number | null
  restingHr: number | null
  strain: number | null
  steps: number | null
  workout: WorkoutItem[]
  note: string
}

export type CommandState = {
  revision: number
  example: boolean
  headline: string
  priorities: Priority[]
  schedule: ScheduleBlock[]
  activations: Activation[]
  savings: Savings
  queue: QueueItem[]
  feed: FeedItem[]
  notes: NoteItem[]
  pinnedGames: PinnedGame[]
  health: HealthState
  updatedAt: string
}

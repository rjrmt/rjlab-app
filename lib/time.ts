export type DisplayMode = "morning" | "ops" | "night"
export type ModeChoice = "auto" | DisplayMode

const MODE_CHOICES = new Set<ModeChoice>(["auto", "morning", "ops", "night"])

export function parseModeChoice(value: string | undefined): ModeChoice {
  if (value && MODE_CHOICES.has(value as ModeChoice)) return value as ModeChoice
  return "auto"
}

/** America/New_York wall clock. 05:00–11:59 morning, 12:00–22:29 ops, otherwise night. */
export function displayModeAt(date: Date): DisplayMode {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  let hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0")
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0")
  if (hour === 24) hour = 0
  const mins = hour * 60 + minute
  if (mins >= 5 * 60 && mins < 12 * 60) return "morning"
  if (mins >= 12 * 60 && mins < 22 * 60 + 30) return "ops"
  return "night"
}

export function resolveMode(choice: ModeChoice, date: Date): DisplayMode {
  return choice === "auto" ? displayModeAt(date) : choice
}

export function formatClock(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(date)
}

export function formatDay(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date)
}

export const MODE_LABEL: Record<DisplayMode, string> = {
  morning: "Morning",
  ops: "Day",
  night: "Night",
}

export const US_ZONES = [
  { id: "et", label: "ET", city: "Fort Lauderdale", zone: "America/New_York" },
  { id: "ct", label: "CT", city: "Chicago", zone: "America/Chicago" },
  { id: "mt", label: "MT", city: "Denver", zone: "America/Denver" },
  { id: "pt", label: "PT", city: "Los Angeles", zone: "America/Los_Angeles" },
] as const

export function greetingFor(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)
  let hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0")
  if (hour === 24) hour = 0
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

export function formatZoneClock(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(date)
}

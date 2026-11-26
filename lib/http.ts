import "server-only"

export const privateJson = { "Cache-Control": "private, no-store" }

export function cookieSecure(request: Request): boolean {
  const forced = process.env.COMMAND_CENTER_COOKIE_SECURE
  if (forced === "true") return true
  if (forced === "false") return false
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim()
  return proto === "https"
}

export function clipText(value: unknown, max: number): string {
  if (typeof value !== "string") return ""
  return value.trim().slice(0, max)
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

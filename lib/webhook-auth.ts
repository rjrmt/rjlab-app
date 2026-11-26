import "server-only"

import { safeEqual } from "@/lib/safe-equal"

const DEV_WEBHOOK_SECRET = "dev-only-webhook-secret-change-me"

export function webhookSecret(): string | null {
  const env = process.env.COMMAND_CENTER_WEBHOOK_SECRET?.trim()
  if (env && env.length >= 16) return env
  if (process.env.NODE_ENV !== "production") return DEV_WEBHOOK_SECRET
  return null
}

export function authorizedWebhook(header: string | null): boolean {
  const secret = webhookSecret()
  if (!secret || !header) return false
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim())
  if (!match?.[1]) return false
  return safeEqual(match[1], secret)
}

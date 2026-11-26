import "server-only"

import { safeEqual } from "@/lib/safe-equal"

export const DEV_PIN = "246810"

/**
 * Auth seam. `EnvPinAuth` checks `COMMAND_CENTER_PIN`.
 * Swap `getCommandAuth()` for a Supabase Auth provider later and keep the
 * HttpOnly session cookie in `lib/session-token.ts` as the gate the proxy
 * and route handlers already verify. See README.
 */
export interface CommandAuth {
  verifyPin(pin: string): Promise<boolean>
}

class EnvPinAuth implements CommandAuth {
  async verifyPin(pin: string): Promise<boolean> {
    const configured = process.env.COMMAND_CENTER_PIN
    const expected =
      configured && configured.length > 0
        ? configured
        : process.env.NODE_ENV !== "production"
          ? DEV_PIN
          : null
    if (!expected || !pin) return false
    return safeEqual(pin, expected)
  }
}

export function getCommandAuth(): CommandAuth {
  return new EnvPinAuth()
}

export function devPinHint(): boolean {
  return process.env.NODE_ENV !== "production" && !process.env.COMMAND_CENTER_PIN
}

export function pinConfigured(): boolean {
  if (process.env.COMMAND_CENTER_PIN && process.env.COMMAND_CENTER_PIN.length > 0) return true
  return process.env.NODE_ENV !== "production"
}

import "server-only"

import { createClient } from "@supabase/supabase-js"

/**
 * Server-only access to the isolated `command_center` schema.
 * The service role key bypasses RLS. Never import this module from a client component.
 */
function createAdmin(url: string, key: string) {
  return createClient(url, key, {
    db: { schema: "command_center" },
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

type CommandClient = ReturnType<typeof createAdmin>

let client: CommandClient | null | undefined

export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim())
}

export function getSupabaseAdmin(): CommandClient | null {
  if (client !== undefined) return client
  const url = process.env.SUPABASE_URL?.trim()
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !key) {
    client = null
    return client
  }
  try {
    client = createAdmin(url, key)
  } catch (error) {
    logCommandError(error)
    client = null
  }
  return client
}

export function logCommandError(error: unknown) {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "command_center query failed"
  console.error("command_center", message)
}

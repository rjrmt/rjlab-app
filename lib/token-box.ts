import "server-only"

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto"

import { sessionSecret } from "@/lib/session-token"

function key(): Buffer | null {
  const secret = sessionSecret()
  if (!secret) return null
  return createHash("sha256").update(secret).digest()
}

export function encryptSecret(plain: string): string | null {
  const secretKey = key()
  if (!secretKey || !plain) return null
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", secretKey, iv)
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, body]).toString("base64url")
}

export function decryptSecret(packed: string): string | null {
  const secretKey = key()
  if (!secretKey || !packed) return null
  try {
    const raw = Buffer.from(packed, "base64url")
    if (raw.length < 29) return null
    const iv = raw.subarray(0, 12)
    const tag = raw.subarray(12, 28)
    const body = raw.subarray(28)
    const decipher = createDecipheriv("aes-256-gcm", secretKey, iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8")
  } catch {
    return null
  }
}

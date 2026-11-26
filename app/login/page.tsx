import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { LoginScreen } from "@/components/login-screen"
import { DEV_PIN, devPinHint } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Unlock",
  robots: { index: false, follow: false },
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="telemetry-grid min-h-dvh" />}>
      <LoginBody />
    </Suspense>
  )
}

async function LoginBody() {
  await connection()
  const hint = devPinHint()
    ? `Development PIN is ${DEV_PIN} until COMMAND_CENTER_PIN is set. See the README.`
    : ""
  return <LoginScreen hint={hint} />
}

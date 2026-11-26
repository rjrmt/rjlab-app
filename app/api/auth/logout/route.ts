import { NextResponse } from "next/server"

import { SESSION_COOKIE } from "@/lib/session-token"

export async function POST() {
  const response = NextResponse.json({ ok: true })
  response.cookies.set({
    name: SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COMMAND_CENTER_COOKIE_SECURE === "true",
    path: "/",
    maxAge: 0,
  })
  return response
}

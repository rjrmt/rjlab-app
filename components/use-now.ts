"use client"

import { useEffect, useState } from "react"

export function useNow(initialIso?: string) {
  const [now, setNow] = useState<Date | null>(initialIso ? new Date(initialIso) : null)

  useEffect(() => {
    const tick = () => setNow(new Date())
    if (!initialIso) tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [initialIso])

  return now
}

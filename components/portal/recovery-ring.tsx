"use client"

import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion"
import { useEffect } from "react"

import { cn } from "@/lib/utils"

export function RecoveryRing({
  value,
  size = 112,
  max = 100,
  color,
  display,
  label = "Recovery",
  className,
}: {
  value: number | null
  size?: number
  max?: number
  color?: string
  display?: string
  label?: string
  className?: string
}) {
  const reduce = useReducedMotion()
  const ratio = value == null || max <= 0 ? 0 : Math.max(0, Math.min(1, value / max))
  const zone = value == null ? "rgba(255,255,255,0.28)" : value >= 67 ? "#00E38C" : value >= 34 ? "#FFE14A" : "#FF4D4D"
  const stroke = color ?? zone
  const radius = 40
  const circumference = 2 * Math.PI * radius
  const progress = useSpring(reduce ? ratio : 0, { stiffness: 70, damping: 18, mass: 0.6 })
  const dash = useTransform(progress, (next) => `${circumference * next} ${circumference}`)
  const shown = display ?? (value == null ? "—" : String(Math.round(value)))

  useEffect(() => {
    progress.set(ratio)
  }, [progress, ratio])

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={cn("shrink-0", className)} role="img" aria-label={value == null ? `${label} unavailable` : `${label} ${shown}`}>
      <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
      <motion.circle
        cx="50"
        cy="50"
        r={radius}
        fill="none"
        stroke={stroke}
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={dash}
        transform="rotate(-90 50 50)"
      />
      <text x="50" y="55" textAnchor="middle" fill="#F5F5F7" fontSize="16" fontFamily="var(--font-jakarta), -apple-system, sans-serif">
        {shown}
      </text>
    </svg>
  )
}

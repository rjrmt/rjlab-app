"use client"

import dynamic from "next/dynamic"
import { useRef, type ReactNode } from "react"

import { ART } from "@/lib/art"
import { HeroBanner } from "@/components/visual/photo-card"

const TwilightCanvas = dynamic(
  () => import("@/components/spatial/twilight-canvas").then((mod) => mod.TwilightCanvas),
  { ssr: false },
)

export function AmbientHero({
  children,
  className,
  priority = false,
}: {
  children: ReactNode
  className?: string
  priority?: boolean
}) {
  const pointer = useRef({ x: 0, y: 0 })
  return (
    <HeroBanner
      src={ART.hero}
      alt="Miami skyline at twilight across the water"
      priority={priority}
      className={className}
      canvas={<TwilightCanvas pointer={pointer} />}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current.x = (event.clientX - rect.left) / rect.width - 0.5
        pointer.current.y = (event.clientY - rect.top) / rect.height - 0.5
      }}
    >
      {children}
    </HeroBanner>
  )
}

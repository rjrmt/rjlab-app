"use client"

import { animate, useMotionValue, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { GLOBE_LAND } from "@/lib/globe-land"
import { FORT_LAUDERDALE } from "@/lib/places"
import type { Quake } from "@/lib/public-types"

export function TelemetryGlobe({ quakes }: { quakes: Quake[] }) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; spin: number; tilt: number } | null>(null)
  const [diameter, setDiameter] = useState(320)
  const spin = useMotionValue(96)
  const tilt = useMotionValue(-18)

  useEffect(() => {
    const node = box.current
    if (!node) return
    const measure = () => setDiameter(node.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const node = scene.current
    if (!node) return
    const apply = () => {
      node.style.transform = `rotateX(${tilt.get()}deg) rotateY(${spin.get()}deg)`
    }
    apply()
    const unspin = spin.on("change", apply)
    const untilt = tilt.on("change", apply)
    return () => {
      unspin()
      untilt()
    }
  }, [spin, tilt])

  useEffect(() => {
    if (reduce) return
    const controls = animate(spin, spin.get() + 360, {
      duration: 56,
      ease: "linear",
      repeat: Infinity,
    })
    return () => controls.stop()
  }, [reduce, spin])

  const radius = diameter / 2 - 28

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (reduce) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, spin: spin.get(), tilt: tilt.get() }
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const origin = drag.current
    if (!origin) return
    spin.set(origin.spin + (event.clientX - origin.x) * 0.45)
    tilt.set(Math.max(-55, Math.min(20, origin.tilt + (event.clientY - origin.y) * 0.28)))
  }

  function endDrag() {
    drag.current = null
  }

  return (
    <div
      ref={box}
      className="relative mx-auto aspect-square w-full max-w-[440px] touch-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      role="img"
      aria-label="Spatial telemetry globe centered on Fort Lauderdale"
    >
      <div className="pointer-events-none absolute inset-[8%] rounded-full bg-[radial-gradient(circle_at_40%_35%,#163044,#070b12_68%)] shadow-[inset_0_0_40px_rgba(0,0,0,0.45)]" />
      <div className="absolute inset-[8%]">
        <div className="absolute inset-0" style={{ perspective: Math.round(diameter * 1.15) }}>
          <div ref={scene} className="globe-scene">
            {[0, 30, 60, 90, 120, 150].map((angle) => (
              <span
                key={angle}
                className="absolute top-1/2 left-1/2 rounded-full border border-cyan-100/15"
                style={{
                  width: radius * 2,
                  height: radius * 2,
                  transform: `translate(-50%, -50%) rotateY(${angle}deg)`,
                }}
              />
            ))}
            <span
              className="absolute top-1/2 left-1/2 rounded-full border border-amber-100/25"
              style={{
                width: radius * 2,
                height: radius * 2,
                transform: "translate(-50%, -50%) rotateX(90deg)",
              }}
            />
            {GLOBE_LAND.map(([lat, lon], index) => (
              <Anchor key={`land-${index}`} lat={lat} lon={lon} radius={radius}>
                <span className="block size-[3px] rounded-full bg-cyan-100/80" />
              </Anchor>
            ))}
            {quakes.slice(0, 8).map((quake) => (
              <Anchor key={quake.id} lat={quake.lat} lon={quake.lon} radius={radius}>
                <span
                  className="block rounded-full bg-amber-300"
                  style={{ width: quake.mag >= 6 ? 8 : 5, height: quake.mag >= 6 ? 8 : 5 }}
                />
              </Anchor>
            ))}
            <Anchor lat={FORT_LAUDERDALE.lat} lon={FORT_LAUDERDALE.lon} radius={radius}>
              <span className="relative block size-3 rounded-full bg-amber-300 shadow-[0_0_16px_#f0b429]">
                <span className="absolute -top-4 left-4 font-mono text-[11px] tracking-[0.16em] whitespace-nowrap text-cyan-50">
                  FLL
                </span>
              </span>
            </Anchor>
          </div>
        </div>
      </div>
      <div
        className="pointer-events-none absolute inset-[8%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.2), transparent 24%), radial-gradient(circle at 70% 80%, rgba(4,8,14,0.35), transparent 42%)",
          boxShadow: "inset 0 0 0 1px rgba(214,236,255,0.3), 0 0 48px rgba(94,231,255,0.14)",
        }}
      />
      <p className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[10px] tracking-[0.22em] text-cyan-100/55">
        {reduce ? "FORT LAUDERDALE" : "DRAG TO ORBIT"}
      </p>
    </div>
  )
}

function Anchor({
  lat,
  lon,
  radius,
  children,
}: {
  lat: number
  lon: number
  radius: number
  children: ReactNode
}) {
  return (
    <div
      className="globe-anchor absolute top-1/2 left-1/2"
      style={{ transform: `rotateY(${lon}deg) rotateX(${-lat}deg) translateZ(${radius}px)` }}
    >
      <div className="globe-dot -translate-x-1/2 -translate-y-1/2">{children}</div>
    </div>
  )
}

"use client"

import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { FORT_LAUDERDALE } from "@/lib/places"
import type { Quake } from "@/lib/public-types"
import { MAP_HEIGHT, MAP_WIDTH, project, WORLD_LAND } from "@/lib/world-map"

type View = { x: number; y: number; k: number }

const GRATICULE = buildGraticule()
const HQ = project(FORT_LAUDERDALE.lon, FORT_LAUDERDALE.lat)

export function TelemetryMap({ quakes }: { quakes: Quake[] }) {
  const [view, setView] = useState<View>({ x: 0, y: 0, k: 1 })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const drag = useRef<{ id: number; x: number; y: number; ox: number; oy: number } | null>(null)
  const selected = quakes.find((quake) => quake.id === selectedId) ?? null

  useEffect(() => {
    const element = frame.current
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const factor = event.deltaY > 0 ? 0.92 : 1.08
      setView((current) => clamp({ ...current, k: current.k * factor }))
    }
    element.addEventListener("wheel", onWheel, { passive: false })
    return () => element.removeEventListener("wheel", onWheel)
  }, [])

  function onPointerDown(event: React.PointerEvent<SVGSVGElement>) {
    const target = event.target
    if (target instanceof Element && target.closest("[data-pin]")) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, ox: view.x, oy: view.y }
  }

  function onPointerMove(event: React.PointerEvent<SVGSVGElement>) {
    const current = drag.current
    if (!current || current.id !== event.pointerId) return
    const rect = event.currentTarget.getBoundingClientRect()
    const scaleX = MAP_WIDTH / rect.width
    const scaleY = MAP_HEIGHT / rect.height
    setView((value) =>
      clamp({
        ...value,
        x: current.ox + (event.clientX - current.x) * scaleX,
        y: current.oy + (event.clientY - current.y) * scaleY,
      }),
    )
  }

  function onPointerUp(event: React.PointerEvent<SVGSVGElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null
  }

  return (
    <div ref={frame} className="relative h-full min-h-[320px] overflow-hidden bg-[#071018]">
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="h-full w-full touch-none"
        role="img"
        aria-label="World map with Fort Lauderdale marked and magnitude 4.5 or greater earthquakes"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="#071018" />
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          {GRATICULE.map((points) => (
            <polyline key={points.slice(0, 24)} points={points} fill="none" stroke="rgba(126,235,255,0.12)" strokeWidth={0.6} />
          ))}
          <path d={WORLD_LAND} fill="#123246" stroke="#67e8f9" strokeWidth={0.6} strokeLinejoin="round" />
          {quakes.map((quake) => {
            const [x, y] = project(quake.lon, quake.lat)
            const heavy = quake.mag >= 6
            return (
              <g key={quake.id} data-pin>
                <circle
                  cx={x}
                  cy={y}
                  r={2.2 + quake.mag * 0.55}
                  fill={heavy ? "#ff6b4a" : "#f0b429"}
                  fillOpacity={0.9}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(quake.id)}
                >
                  <title>{`M${quake.mag.toFixed(1)} ${quake.place}`}</title>
                </circle>
              </g>
            )
          })}
          <g
            data-pin
            className="cursor-pointer"
            transform={`translate(${HQ[0]} ${HQ[1]}) scale(${1 / view.k})`}
            onClick={() => setSelectedId("hq")}
          >
            <circle r={18} fill="none" stroke="#7eebff" strokeWidth={1.5} className="beacon-ping" />
            <circle r={5.5} fill="#f0b429" />
            <text x={14} y={5} fill="#d9fbff" fontSize={16} fontFamily="ui-monospace, monospace">
              FLL HQ
            </text>
          </g>
        </g>
      </svg>
      <div className="absolute top-2 left-2 font-mono text-[10px] tracking-[0.18em] text-cyan-100/70">
        {FORT_LAUDERDALE.lat.toFixed(2)}°N {Math.abs(FORT_LAUDERDALE.lon).toFixed(2)}°W
      </div>
      <div className="absolute right-2 bottom-2 flex gap-1">
        <Button type="button" variant="outline" className="h-10 w-10 bg-[#0c121a]/80" onClick={() => setView((v) => clamp({ ...v, k: v.k * 1.25 }))} aria-label="Zoom in">
          +
        </Button>
        <Button type="button" variant="outline" className="h-10 w-10 bg-[#0c121a]/80" onClick={() => setView((v) => clamp({ ...v, k: v.k / 1.25 }))} aria-label="Zoom out">
          −
        </Button>
        <Button type="button" variant="outline" className="h-10 bg-[#0c121a]/80 px-2" onClick={() => setView(focusHq())}>
          FLL
        </Button>
      </div>
      {selectedId === "hq" ? (
        <MapCard title="RJ Lab" body="Fort Lauderdale headquarters beacon." onClose={() => setSelectedId(null)} />
      ) : null}
      {selected ? (
        <MapCard
          title={`M${selected.mag.toFixed(1)} · ${selected.place}`}
          body={`${selected.depthKm} km deep · ${new Date(selected.time).toUTCString()}`}
          href={selected.url}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}

function MapCard({
  title,
  body,
  href,
  onClose,
}: {
  title: string
  body: string
  href?: string
  onClose: () => void
}) {
  return (
    <div className="absolute bottom-14 left-2 max-w-[280px] border border-cyan-200/20 bg-[#0c121a]/95 p-3 text-sm">
      <p className="font-medium">{title}</p>
      <p className="mt-1 text-cyan-50/70">{body}</p>
      <div className="mt-2 flex gap-3 text-xs">
        {href ? (
          <a className="text-cyan-200 underline-offset-2 hover:underline" href={href} target="_blank" rel="noopener noreferrer">
            USGS
          </a>
        ) : null}
        <button type="button" className="text-cyan-50/60" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  )
}

function focusHq(): View {
  const k = 3.4
  return clamp({
    k,
    x: MAP_WIDTH / 2 - HQ[0] * k,
    y: MAP_HEIGHT / 2 - HQ[1] * k,
  })
}

function clamp(view: View): View {
  const k = Math.min(8, Math.max(1, view.k))
  const limit = 420 * k
  return {
    k,
    x: Math.max(-limit, Math.min(limit, view.x)),
    y: Math.max(-limit, Math.min(limit, view.y)),
  }
}

function buildGraticule(): string[] {
  const lines: string[] = []
  for (let lon = -150; lon <= 180; lon += 30) {
    const points: string[] = []
    for (let lat = -80; lat <= 80; lat += 5) {
      const [x, y] = project(lon, lat)
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`)
    }
    lines.push(points.join(" "))
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const points: string[] = []
    for (let lon = -180; lon <= 180; lon += 6) {
      const [x, y] = project(lon, lat)
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`)
    }
    lines.push(points.join(" "))
  }
  return lines
}

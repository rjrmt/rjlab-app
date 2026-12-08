"use client"

import { useRef, useState } from "react"
import { useReducedMotion } from "framer-motion"

import { FAVORITES, type FavoriteIcon, type FavoriteLink } from "@/lib/favorites"

const REACH = 120
const MAX_SCALE = 1.45

export function FavoritesDock() {
  const reduce = useReducedMotion()
  const dockRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Record<string, HTMLElement | null>>({})
  const [scales, setScales] = useState<Record<string, number>>({})
  const [focusId, setFocusId] = useState<string | null>(null)

  function measure(clientX: number) {
    const dock = dockRef.current
    if (!dock || reduce) return
    const dockRect = dock.getBoundingClientRect()
    const pointer = clientX - dockRect.left
    const next: Record<string, number> = {}
    for (const item of FAVORITES) {
      const node = itemRefs.current[item.id]
      if (!node) {
        next[item.id] = 1
        continue
      }
      const rect = node.getBoundingClientRect()
      const center = rect.left - dockRect.left + rect.width / 2
      const distance = Math.abs(pointer - center)
      if (distance >= REACH) {
        next[item.id] = 1
        continue
      }
      const closeness = (Math.cos((distance / REACH) * Math.PI) + 1) / 2
      next[item.id] = 1 + (MAX_SCALE - 1) * closeness
    }
    setScales(next)
  }

  return (
    <div className="mt-4">
      <h2 className="text-center text-[13px] font-medium text-[#3a3a3c]">Favorites</h2>
      <div className="mt-3 min-w-0 overflow-x-auto pb-2">
        <nav
          ref={dockRef}
          aria-label="Favorite links"
          className="mx-auto flex w-max min-w-full items-end justify-center gap-1 rounded-[28px] bg-white/90 px-5 pt-12 pb-3 shadow-[0_12px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/5 backdrop-blur-xl sm:gap-2"
          onPointerMove={(event) => {
            if (event.pointerType === "touch" || reduce) return
            measure(event.clientX)
          }}
          onPointerLeave={() => setScales({})}
        >
          <ul className="flex items-end gap-1 sm:gap-2">
            {FAVORITES.map((item) => (
              <li key={item.id}>
                <DockItem
                  item={item}
                  scale={scales[item.id] ?? (!reduce && focusId === item.id ? 1.28 : 1)}
                  setRef={(node) => {
                    itemRefs.current[item.id] = node
                  }}
                  onFocus={() => setFocusId(item.id)}
                  onBlur={() => setFocusId((current) => (current === item.id ? null : current))}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  )
}

function DockItem({
  item,
  scale,
  setRef,
  onFocus,
  onBlur,
}: {
  item: FavoriteLink
  scale: number
  setRef: (node: HTMLElement | null) => void
  onFocus: () => void
  onBlur: () => void
}) {
  const style = {
    transform: `translateY(${(1 - scale) * 18}px) scale(${scale})`,
    zIndex: Math.round(scale * 10),
  }
  const className =
    "flex w-[4.5rem] origin-bottom flex-col items-center gap-1 rounded-2xl transition-transform duration-100 ease-out motion-reduce:transform-none motion-reduce:transition-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0071e3]"

  if (item.placeholder || !item.href) {
    return (
      <div ref={setRef} className={`${className} opacity-80`} style={style} title="Add this link in lib/favorites.ts">
        <IconTile icon={item.icon} muted />
        <span className="text-center text-[11px] leading-tight font-medium text-[#3a3a3c]">{item.label}</span>
        <span className="sr-only">Empty favorite. Add the link in the favorites config.</span>
      </div>
    )
  }

  return (
    <a
      ref={setRef}
      href={item.href}
      style={style}
      className={className}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <IconTile icon={item.icon} />
      <span className="text-center text-[11px] leading-tight font-medium text-[#1d1d1f]">
        {item.label}
        {item.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
      </span>
    </a>
  )
}

function IconTile({ icon, muted = false }: { icon: FavoriteIcon; muted?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid size-12 place-items-center rounded-[16px] shadow-[0_6px_16px_rgba(0,0,0,0.06)] ${muted ? "border border-dashed border-black/20 bg-[#f5f5f7] text-[#3a3a3c]" : "bg-[#1d1d1f] text-white"}`}
    >
      <Mark icon={icon} />
    </span>
  )
}

function Mark({ icon }: { icon: FavoriteIcon }) {
  if (icon === "plus") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 5v14M5 12h14" />
      </svg>
    )
  }
  if (icon === "games") {
    return (
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
        <path d="M9 7.5v9l8-4.5-8-4.5Z" />
      </svg>
    )
  }
  if (icon === "campus") {
    return <span className="text-[11px] font-semibold tracking-tight">FL</span>
  }
  const letter = icon === "linkedin" ? "in" : icon === "github" ? "gh" : "X"
  return <span className="text-[13px] font-semibold tracking-tight">{letter}</span>
}

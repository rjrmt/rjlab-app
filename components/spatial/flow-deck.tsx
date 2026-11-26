"use client"

import { motion, useMotionValue, useReducedMotion } from "framer-motion"
import { useEffect, useRef, useState, type ReactNode } from "react"

export type DeckCard = {
  id: string
  label: string
  node: ReactNode
}

export function FlowDeck({ cards }: { cards: DeckCard[] }) {
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [wide, setWide] = useState(false)
  const startX = useRef<number | null>(null)
  const moved = useRef(false)

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")
    const apply = () => setWide(query.matches)
    apply()
    query.addEventListener("change", apply)
    return () => query.removeEventListener("change", apply)
  }, [])

  const active = Math.min(index, Math.max(cards.length - 1, 0))

  function go(next: number) {
    setIndex(Math.max(0, Math.min(cards.length - 1, next)))
  }

  if (reduce) {
    return (
      <div className="grid gap-4">
        {cards.map((card) => (
          <section key={card.id} aria-label={card.label}>
            {card.node}
          </section>
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="font-mono text-[10px] tracking-[0.28em] text-cyan-100/55">SPATIAL STACK</p>
        <p className="font-mono text-[10px] tracking-[0.16em] text-cyan-50/50">
          {active + 1} / {cards.length}
          <span className="ml-2 text-cyan-100/80">{cards[active]?.label}</span>
        </p>
      </div>
      <div className="overflow-x-clip">
      <div
        className="relative h-[min(54dvh,520px)] [perspective:1400px]"
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="Command stack"
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(active + 1)
          if (event.key === "ArrowLeft") go(active - 1)
        }}
        onPointerDown={(event) => {
          if (event.target instanceof Element && event.target.closest("a,button,input,textarea")) return
          startX.current = event.clientX
          moved.current = false
        }}
        onPointerMove={(event) => {
          if (startX.current == null) return
          if (Math.abs(event.clientX - startX.current) > 12) moved.current = true
        }}
        onPointerUp={(event) => {
          if (startX.current == null) return
          const delta = event.clientX - startX.current
          startX.current = null
          if (delta < -48) go(active + 1)
          else if (delta > 48) go(active - 1)
        }}
        onPointerCancel={() => {
          startX.current = null
        }}
      >
        {cards.map((card, cardIndex) => {
          const offset = cardIndex - active
          const distance = Math.abs(offset)
          return (
            <motion.article
              key={card.id}
              className="absolute inset-x-0 top-0 mx-auto h-full w-full max-w-[520px] overflow-auto"
              animate={{
                x: offset * (wide ? 168 : 28),
                z: -distance * (wide ? 110 : 48),
                rotateY: offset * (wide ? -16 : -7),
                scale: 1 - distance * 0.045,
                opacity: distance > 2 ? 0 : 1 - distance * 0.16,
              }}
              transition={{ type: "spring", stiffness: 280, damping: 30, mass: 0.8 }}
              style={{ zIndex: 30 - distance, transformStyle: "preserve-3d" }}
              onClick={() => {
                if (moved.current) return
                go(cardIndex)
              }}
            >
              <div className={cardIndex === active ? "h-full" : "pointer-events-none h-full"}>{card.node}</div>
            </motion.article>
          )
        })}
      </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {cards.map((card, cardIndex) => (
          <button
            key={card.id}
            type="button"
            aria-label={`Show ${card.label}`}
            aria-current={cardIndex === active}
            className={`h-11 min-w-11 rounded-full px-3 font-mono text-[10px] tracking-[0.14em] ${
              cardIndex === active
                ? "bg-cyan-200 text-slate-950"
                : "border border-cyan-100/20 text-cyan-50/70"
            }`}
            onClick={() => go(cardIndex)}
          >
            {card.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function SpatialStage({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const frame = useRef<HTMLDivElement>(null)
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const node = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = node.current
    if (!target) return
    const apply = () => {
      target.style.transform = reduce ? "none" : `rotateX(${rx.get()}deg) rotateY(${ry.get()}deg)`
    }
    apply()
    const unrx = rx.on("change", apply)
    const unry = ry.on("change", apply)
    return () => {
      unrx()
      unry()
    }
  }, [reduce, rx, ry])

  return (
    <div
      ref={frame}
      className="[perspective:1600px]"
      onPointerMove={(event) => {
        if (reduce || !frame.current || window.innerWidth < 1024) return
        const box = frame.current.getBoundingClientRect()
        const px = (event.clientX - box.left) / box.width - 0.5
        const py = (event.clientY - box.top) / box.height - 0.5
        ry.set(px * 3.2)
        rx.set(-py * 2.4)
      }}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
    >
      <div ref={node} className="[transform-style:preserve-3d]">
        {children}
      </div>
    </div>
  )
}

"use client"

import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useRef, useState } from "react"

import { FavoritesDock } from "@/components/portfolio/favorites-dock"
import { LiveStrip } from "@/components/portfolio/live-strip"
import { PortalEntry } from "@/components/portfolio/portal-entry"
import { PROFILE } from "@/lib/portfolio"

const ResumeTour = dynamic(() => import("@/components/portfolio/resume-tour").then((mod) => mod.ResumeTour), {
  ssr: false,
})

const Toy = dynamic(() => import("@/components/portfolio/xray-scene").then((mod) => mod.XrayScene), {
  ssr: false,
})

const WORK = {
  laly: {
    kicker: "Laly Agency",
    title: "Activations, as systems.",
    beats: [
      { title: "The seat", body: "Project manager since August 2026. Brand, the room, and the report after the lights.", href: PROFILE.linkedin, label: "LinkedIn" },
      { title: "The room", body: "If the audience notices the tech, it was not finished." },
      { title: "Laly Live", body: "A phone is the buzzer. The TV board stays with the room.", href: "/games", label: "Open the room" },
    ],
  },
  flhs: {
    kicker: "Fort Lauderdale High",
    title: "Shipped the same morning.",
    beats: [
      { title: "Testing locator", body: "1,000+ students. An ID in, a room out. The paper rosters left the hallway.", href: "https://www.flhstesting.com", label: "Try it" },
      { title: "Tardy kiosk", body: "Zero budget, in use since June 2025. Scan, log, print the pass." },
      { title: "The rack", body: "DMX, Q-SYS, and Shure, rebuilt so the auditorium can be trusted.", href: "https://www.linkedin.com/posts/rjrmt_walked-into-an-auditorium-setup-that-looked-activity-7443033001611034625-MPQN", label: "The note" },
    ],
  },
} as const

const PATH = [
  { when: "2017 — 2025", title: "The bench", body: "Best Buy. Board-level repair, then the field, then the techs I trained." },
  { when: "2016 — 2022", title: "The clinic", body: "Lauderdale Lakes. HIPAA systems. Downtime was not an option." },
  { when: "2025 —", title: "The campus", body: "FLHS. 150+ staff. Built because a purchase order would miss the morning." },
  { when: "2026 —", title: "The room", body: "Laly. The creative plan and the operating plan are one project." },
] as const

type Side = keyof typeof WORK

export function PortfolioHome() {
  const reduce = useReducedMotion()
  const pointer = useRef({ x: 0, y: 0 })
  const [side, setSide] = useState<Side>("laly")
  const [beat, setBeat] = useState(0)
  const [tour, setTour] = useState(false)
  const work = WORK[side]
  const item = work.beats[beat] ?? work.beats[0]

  function choose(next: Side) {
    setSide(next)
    setBeat(0)
  }

  return (
    <div className="min-h-dvh bg-[#f5f5f7] text-[#1d1d1f]">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-[#f5f5f7]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-3">
          <a href="#top" className="text-[15px] font-semibold tracking-tight">
            RJ
          </a>
          <nav className="ml-auto flex items-center gap-4 text-[13px] text-[#3a3a3c] sm:gap-5" aria-label="Portfolio">
            <a href="#work" className="hover:text-[#1d1d1f]">Work</a>
            <a href="#path" className="hidden hover:text-[#1d1d1f] sm:inline">Path</a>
            <button
              type="button"
              onClick={() => setTour(true)}
              className="hover:text-[#1d1d1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
            >
              Walk
            </button>
          </nav>
          <a href="#portal" className="rounded-full bg-[#0071e3] px-4 py-2 text-[13px] font-medium text-white">
            Enter
          </a>
        </div>
      </header>

      <main>
        <section id="top" className="mx-auto grid max-w-5xl items-center gap-8 px-5 py-10 md:grid-cols-[1.05fr_0.95fr] md:py-16">
          <div className="order-1">
            <p className="text-[13px] font-medium text-[#0071e3]">Fort Lauderdale</p>
            <h1 className="mt-2 text-[clamp(3.2rem,8vw,5.4rem)] leading-[0.96] font-semibold tracking-[-0.03em]">
              RJ Ramautar
            </h1>
            <p className="mt-4 max-w-md text-[19px] leading-snug text-[#6e6e73]">
              I run the room. Brand activations at Laly, campus systems at FLHS, and the layer underneath both.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setTour(true)}
                className="rounded-full bg-[#1d1d1f] px-5 py-3 text-[15px] font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
              >
                Walk me through it
              </button>
              <a href="#work" className="rounded-full px-5 py-3 text-[15px] font-medium text-[#0071e3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]">
                See the work
              </a>
            </div>
          </div>

          <div
            className="relative order-3 h-[340px] cursor-grab overflow-hidden rounded-[32px] bg-[#d7e8f8] shadow-[0_20px_50px_rgba(0,113,227,0.12)] active:cursor-grabbing md:order-2 md:h-[420px]"
            onPointerMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect()
              pointer.current.x = (event.clientX - rect.left) / rect.width - 0.5
              pointer.current.y = (event.clientY - rect.top) / rect.height - 0.5
            }}
            onPointerLeave={() => {
              pointer.current.x = 0
              pointer.current.y = 0
            }}
          >
            {reduce ? <StaticStack /> : <Toy pointer={pointer} pose="toy" focus={beat} />}
            <p className="pointer-events-none absolute bottom-4 left-5 text-[13px] font-medium text-[#1d1d1f]/70">
              Drag the stack · layer 0{beat + 1}
            </p>
          </div>
          <div className="order-2 min-w-0 md:order-3 md:col-span-2">
            <LiveStrip />
            <FavoritesDock />
          </div>
        </section>

        <section id="work" className="mx-auto max-w-5xl px-5 pt-6 pb-16">
          <div className="rounded-[28px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)] md:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-[28px] font-semibold tracking-[-0.02em]">Two jobs. One method.</h2>
              <div className="flex rounded-full bg-[#f5f5f7] p-1" role="tablist" aria-label="Work">
                <Tab on={side === "laly"} onClick={() => choose("laly")}>Laly</Tab>
                <Tab on={side === "flhs"} onClick={() => choose("flhs")}>FLHS</Tab>
              </div>
            </div>
            <p className="mt-2 text-[15px] text-[#0071e3]">{work.kicker}</p>
            <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em]">{work.title}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {work.beats.map((entry, index) => (
                <button
                  key={entry.title}
                  type="button"
                  onClick={() => setBeat(index)}
                  className={`rounded-2xl px-4 py-4 text-left transition ${beat === index ? "bg-[#0071e3] text-white" : "bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]"}`}
                >
                  <span className="block text-[12px] font-medium opacity-70">0{index + 1}</span>
                  <span className="mt-1 block text-[17px] font-semibold">{entry.title}</span>
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${side}-${beat}`}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="mt-5"
              >
                <p className="max-w-xl text-[17px] leading-7 text-[#1d1d1f]">{item.body}</p>
                {"href" in item && item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith("/") ? undefined : "_blank"}
                    rel={item.href.startsWith("/") ? undefined : "noopener noreferrer"}
                    className="mt-3 inline-block text-[15px] font-medium text-[#0071e3]"
                  >
                    {item.label}
                  </a>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        <section id="path" className="mx-auto max-w-5xl px-5 pb-16">
          <h2 className="text-[13px] font-medium text-[#6e6e73]">Eleven years, four rooms</h2>
          <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
            {PATH.map((stop) => (
              <article key={stop.title} className="w-[240px] shrink-0 snap-start rounded-[22px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
                <p className="text-[12px] font-medium text-[#0071e3]">{stop.when}</p>
                <h3 className="mt-2 text-[20px] font-semibold tracking-tight">{stop.title}</h3>
                <p className="mt-2 text-[14px] leading-5 text-[#6e6e73]">{stop.body}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-5 pb-8">
          <button
            type="button"
            onClick={() => setTour(true)}
            className="text-[15px] font-medium text-[#0071e3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
          >
            Walk me through it
          </button>
        </div>

        <PortalEntry />
      </main>
      {tour ? <ResumeTour onClose={() => setTour(false)} /> : null}

      <footer className="border-t border-black/5 px-5 py-8">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-[13px]">
          <p className="text-[#6e6e73]">{PROFILE.name} · Fort Lauderdale</p>
          <nav className="flex gap-4" aria-label="Elsewhere">
            <a className="text-[#0071e3]" href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a className="text-[#0071e3]" href={PROFILE.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <Link className="text-[#0071e3]" href="/games">Games</Link>
          </nav>
        </div>
      </footer>
    </div>
  )
}

function Tab({ on, onClick, children }: { on: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={`h-9 rounded-full px-4 text-[14px] font-medium ${on ? "bg-white text-[#1d1d1f] shadow-sm" : "text-[#6e6e73]"}`}
    >
      {children}
    </button>
  )
}

function StaticStack() {
  return (
    <div className="grid h-full place-items-center" aria-hidden>
      <div className="relative h-28 w-44">
        <span className="absolute inset-x-4 top-2 h-16 rounded-2xl border-2 border-[#0071e3]/50 bg-white/70" />
        <span className="absolute inset-x-2 top-6 h-16 rounded-2xl border-2 border-[#1d1d1f]/30 bg-white/80" />
        <span className="absolute inset-x-0 top-10 h-16 rounded-2xl border-2 border-[#0071e3] bg-white" />
      </div>
    </div>
  )
}

"use client"

import { useMotionValueEvent, useReducedMotion, useScroll, useTransform, motion } from "framer-motion"
import Link from "next/link"
import { useRef, useState } from "react"

import type { Frame } from "@/lib/portfolio"

export function Breakaway({
  id,
  eyebrow,
  title,
  lede,
  frames,
  tone,
}: {
  id: string
  eyebrow: string
  title: string
  lede: string
  frames: Frame[]
  tone: "copper" | "cyan"
}) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })
  const travel = ((frames.length - 1) / frames.length) * 100
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `-${travel}%`])
  const [step, setStep] = useState(1)
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(frames.length, Math.max(1, Math.ceil(value * frames.length)))
    setStep((current) => (current === next ? current : next))
  })

  const rule = "bg-white/80"
  const ink = "text-[#EBEBF5]/60"

  const stacked = (
    <div className="border-t border-white/10 px-5 py-24 md:px-8">
      <SectionIntro eyebrow={eyebrow} title={title} lede={lede} ink={ink} />
      <div className="mx-auto mt-12 grid max-w-6xl gap-4 md:grid-cols-2">
        {frames.map((frame) => (
          <FrameCard key={frame.index} frame={frame} tone={tone} />
        ))}
      </div>
    </div>
  )

  if (reduce) {
    return (
      <section id={id} className="relative">
        {stacked}
      </section>
    )
  }

  return (
    <div id={id}>
      <section className="relative md:hidden">{stacked}</section>
      <section ref={ref} className="relative hidden md:block" style={{ height: `${frames.length * 78}vh` }}>
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[90rem] items-end justify-between gap-6 px-5 pt-24 md:px-8">
          <SectionIntro eyebrow={eyebrow} title={title} lede={lede} ink={ink} compact />
          <p className="nums hidden shrink-0 font-mono text-xs tracking-[0.22em] text-white/45 md:block">
            <span className={ink}>{String(step).padStart(2, "0")}</span>
            <span> / {String(frames.length).padStart(2, "0")}</span>
          </p>
        </div>
        <div className="relative mx-auto mt-6 h-px w-[calc(100%-2.5rem)] max-w-[90rem] bg-white/10 md:w-[calc(100%-4rem)]">
          <motion.div className={`absolute inset-0 origin-left ${rule}`} style={{ scaleX: scrollYProgress }} />
        </div>
        <div className="mt-8 flex min-h-0 flex-1 items-stretch">
          <motion.div style={{ x }} className="flex h-full gap-4 pl-5 pr-[12vw] md:pl-8">
            {frames.map((frame) => (
              <FrameCard key={frame.index} frame={frame} tone={tone} wide />
            ))}
          </motion.div>
        </div>
      </div>
      </section>
    </div>
  )
}

function SectionIntro({
  eyebrow,
  title,
  lede,
  ink,
  compact = false,
}: {
  eyebrow: string
  title: string
  lede: string
  ink: string
  compact?: boolean
}) {
  return (
    <div className="max-w-xl">
      <p className={`text-[12px] font-medium ${ink}`}>{eyebrow}</p>
      <h2
        className={`font-semibold tracking-[-0.03em] text-white ${compact ? "mt-2 text-4xl leading-[0.95] md:text-5xl" : "mt-3 text-4xl leading-[0.95] md:text-6xl"}`}
      >
        {title}
      </h2>
      <p className={`max-w-md text-sm leading-6 text-white/70 ${compact ? "mt-3 md:text-sm" : "mt-4 md:text-base md:leading-7"}`}>{lede}</p>
    </div>
  )
}

function FrameCard({ frame, wide = false }: { frame: Frame; tone?: "copper" | "cyan"; wide?: boolean }) {
  const rule = "bg-white/80"
  return (
    <article
      className={
        wide
          ? "flex h-full max-h-full w-[min(78vw,24rem)] shrink-0 flex-col overflow-hidden border border-white/12 bg-[#1C1C1E] p-6 backdrop-blur-md md:p-7"
          : "flex flex-col border border-white/12 bg-[#1C1C1E] p-6"
      }
    >
      <div className={`h-px w-10 ${rule}`} />
      <p className="mt-6 text-[12px] font-medium text-[#EBEBF5]/60">
        {frame.index} — {frame.kicker}
      </p>
      <h3 className="font-semibold mt-4 text-3xl leading-[1.02] tracking-[-0.03em] text-white">{frame.title}</h3>
      <p className={`mt-4 text-sm leading-6 text-white/70 ${wide ? "min-h-0 flex-1 overflow-y-auto" : ""}`}>{frame.body}</p>
      {frame.href && frame.hrefLabel ? (
        <FrameLink href={frame.href} label={frame.hrefLabel} />
      ) : (
        <span className="mt-auto" />
      )}
    </article>
  )
}

function FrameLink({ href, label }: { href: string; label: string }) {
  const className = "mt-auto inline-flex pt-8 text-[17px] text-[#0A84FF]"
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {label}
      </Link>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
    </a>
  )
}

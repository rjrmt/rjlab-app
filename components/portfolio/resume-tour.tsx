"use client"

import { motion, useReducedMotion } from "framer-motion"
import { useEffect, useId, useRef, useState } from "react"

import { SiteQr } from "@/components/portfolio/site-qr"
import { PROFILE } from "@/lib/portfolio"
import { TOUR, TOUR_SHARE, type TourProof } from "@/lib/resume-tour"

const STEPS = TOUR.length + 1

export function ResumeTour({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)
  const proofId = useId()
  const [step, setStep] = useState(0)
  const [proofIndex, setProofIndex] = useState(0)
  const [copyNote, setCopyNote] = useState("")
  const share = step >= TOUR.length
  const chapter = TOUR[Math.min(step, TOUR.length - 1)]
  const proof = chapter.proofs[proofIndex] ?? chapter.proofs[0]

  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    panelRef.current?.focus()
    return () => {
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key === "ArrowRight") {
        event.preventDefault()
        setStep((current) => Math.min(STEPS - 1, current + 1))
        setProofIndex(0)
      } else if (event.key === "ArrowLeft") {
        event.preventDefault()
        setStep((current) => Math.max(0, current - 1))
        setProofIndex(0)
      } else if (!share && event.key === "ArrowDown") {
        event.preventDefault()
        setProofIndex((current) => Math.min(chapter.proofs.length - 1, current + 1))
      } else if (!share && event.key === "ArrowUp") {
        event.preventDefault()
        setProofIndex((current) => Math.max(0, current - 1))
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [chapter.proofs.length, onClose, share])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Tab" || !panelRef.current) return
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")]
      if (nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  function go(next: number) {
    setStep(next)
    setProofIndex(0)
    setCopyNote("")
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(TOUR_SHARE.url)
      setCopyNote("Copied")
    } catch {
      setCopyNote("Clipboard blocked. The address is rjlab.app.")
    }
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-y-auto bg-[#f5f5f7] text-[#1d1d1f] outline-none"
    >
      <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <p className="text-[13px] font-medium text-[#0071e3]">{share ? "The card" : `Room ${chapter.index}`}</p>
          <p className="text-[13px] text-[#3a3a3c]">
            {step + 1} of {STEPS}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-full px-3 py-2 text-[14px] font-medium text-[#1d1d1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
          >
            Close
          </button>
        </div>

        <div className="mt-6 flex-1">
          {share ? (
            <ShareCard copyNote={copyNote} onCopy={() => void copyLink()} />
          ) : (
            <motion.div
              key={chapter.id}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
            >
              <p className="text-[13px] font-medium text-[#3a3a3c]">{chapter.kicker}</p>
              <h2 id="tour-title" className="mt-2 max-w-2xl text-[clamp(2rem,6vw,3.4rem)] leading-[1.02] font-semibold tracking-[-0.03em]">
                {chapter.title}
              </h2>
              <p className="mt-4 max-w-xl text-[17px] leading-7 text-[#1d1d1f]">{chapter.story}</p>

              <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={`${chapter.kicker} skills`}>
                {chapter.proofs.map((item, index) => {
                  const on = index === proofIndex
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-expanded={on}
                      aria-controls={proofId}
                      onClick={() => setProofIndex(index)}
                      className={`min-h-11 rounded-full px-4 text-[14px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] ${on ? "bg-[#0071e3] text-white" : "bg-white text-[#1d1d1f] shadow-[0_6px_16px_rgba(0,0,0,0.04)]"}`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <ProofPanel id={proofId} proof={proof} />
            </motion.div>
          )}
          {share ? <h2 id="tour-title" className="sr-only">Share card for RJ Ramautar</h2> : null}
        </div>

        <div className="sticky bottom-0 mt-6 bg-[#f5f5f7]/95 py-3 backdrop-blur-xl">
          <div className="flex items-center justify-center gap-2" aria-label="Tour progress">
            {Array.from({ length: STEPS }, (_, index) => {
              const label = index >= TOUR.length ? "Share card" : TOUR[index].kicker
              const on = index === step
              return (
                <button
                  key={label}
                  type="button"
                  aria-current={on ? "step" : undefined}
                  aria-label={`${label}, step ${index + 1} of ${STEPS}`}
                  onClick={() => go(index)}
                  className="grid h-11 w-8 place-items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
                >
                  <span className={`block h-2 rounded-full ${on ? "w-6 bg-[#0071e3]" : "w-2 bg-[#1d1d1f]/25"}`} />
                </button>
              )
            })}
          </div>
          <div className="mt-1 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => go(Math.max(0, step - 1))}
              disabled={step === 0}
              className="min-h-11 rounded-full px-4 text-[15px] font-medium text-[#0071e3] disabled:text-[#8e8e93] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
            >
              Back
            </button>
            <p className="text-center text-[12px] text-[#3a3a3c]">Arrow keys move rooms and skills. Esc closes.</p>
            <button
              type="button"
              onClick={() => (share ? onClose() : go(step + 1))}
              className="min-h-11 rounded-full bg-[#1d1d1f] px-4 text-[15px] font-medium text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
            >
              {share ? "Done" : step === TOUR.length - 1 ? "Share card" : "Next room"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProofPanel({ id, proof }: { id: string; proof: TourProof }) {
  return (
    <div id={id} role="region" aria-live="polite" className="mt-4 rounded-[24px] bg-white p-5 shadow-[0_10px_30px_rgba(0,0,0,0.05)]">
      <p className="text-[12px] font-medium text-[#0071e3]">{proof.when}</p>
      <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.02em]">{proof.title}</h3>
      {proof.figure ? (
        <p className="mt-3">
          <span className="nums text-[40px] leading-none font-semibold tracking-[-0.03em]">{proof.figure}</span>
          {proof.figureLabel ? <span className="mt-1 block text-[14px] text-[#3a3a3c]">{proof.figureLabel}</span> : null}
        </p>
      ) : null}
      <p className="mt-3 text-[16px] leading-7 text-[#1d1d1f]">{proof.body}</p>
      {proof.href && proof.hrefLabel ? (
        <a
          href={proof.href}
          target={proof.href.startsWith("/") ? undefined : "_blank"}
          rel={proof.href.startsWith("/") ? undefined : "noopener noreferrer"}
          className="mt-3 inline-flex min-h-11 items-center text-[15px] font-medium text-[#0071e3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
        >
          {proof.hrefLabel}
          {proof.href.startsWith("/") ? null : <span className="sr-only"> (opens in a new tab)</span>}
        </a>
      ) : null}
      <div className="mt-4 grid min-h-28 place-items-center rounded-2xl border border-dashed border-black/15 bg-[#f5f5f7] px-4 py-6 text-center">
        <p className="text-[13px] leading-5 text-[#3a3a3c]">
          <span className="block font-medium text-[#1d1d1f]">Photo</span>
          {proof.photo}
        </p>
      </div>
    </div>
  )
}

function ShareCard({ copyNote, onCopy }: { copyNote: string; onCopy: () => void }) {
  return (
    <div className="mx-auto max-w-md">
      <p className="text-center text-[13px] font-medium text-[#3a3a3c]">Hand them the phone.</p>
      <article className="mt-3 rounded-[28px] bg-white px-6 py-7 text-center shadow-[0_16px_40px_rgba(0,0,0,0.06)]">
        <div className="mx-auto grid size-20 place-items-center rounded-full border border-dashed border-black/15 bg-[#f5f5f7] px-2 text-center">
          <p className="text-[11px] leading-4 text-[#3a3a3c]">
            <span className="block font-medium text-[#1d1d1f]">Photo</span>
            {TOUR_SHARE.photo}
          </p>
        </div>
        <h3 className="mt-4 text-[32px] leading-none font-semibold tracking-[-0.03em]">{PROFILE.name}</h3>
        <p className="mt-2 text-[15px] text-[#3a3a3c]">
          {PROFILE.role} · {PROFILE.place}
        </p>
        <p className="mt-3 text-[15px] leading-6 text-[#1d1d1f]">{PROFILE.thesis}</p>
        <div className="mx-auto mt-5 w-44 rounded-2xl border border-black/5 p-2">
          <SiteQr />
        </div>
        <p className="mt-3 text-[13px] text-[#3a3a3c]">
          Scan to open{" "}
          <a className="font-medium text-[#0071e3] underline-offset-2 hover:underline" href={TOUR_SHARE.url}>
            rjlab.app
          </a>
        </p>
        <button
          type="button"
          onClick={onCopy}
          className="mt-4 min-h-11 rounded-full bg-[#f5f5f7] px-4 text-[14px] font-medium text-[#1d1d1f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3]"
        >
          {copyNote === "Copied" ? "Copied" : "Copy link"}
        </button>
        <p className="mt-2 min-h-5 text-[13px] text-[#3a3a3c]" role="status">
          {copyNote}
        </p>
      </article>
    </div>
  )
}

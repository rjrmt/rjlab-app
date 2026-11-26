"use client"

import Link from "next/link"
import { Lock } from "lucide-react"

import { PublicShell } from "@/components/shell/public-shell"
import { useNow } from "@/components/use-now"
import { usePublicSignals } from "@/components/use-public-signals"
import { AmbientHero } from "@/components/visual/ambient-hero"
import { PhotoCard } from "@/components/visual/photo-card"
import { ZoneClocks } from "@/components/zone-clocks"
import { ART } from "@/lib/art"
import type { LabGame } from "@/lib/games"
import { greetingFor } from "@/lib/time"

export function FrontPage({ games }: { games: LabGame[] }) {
  const now = useNow()
  const { weather, error } = usePublicSignals()
  const clock = now ?? new Date()
  const temp = weather?.ok ? `${Math.round(weather.tempF ?? 0)}°` : "—"
  const summary = weather?.ok ? weather.summary : weather ? "Weather is quiet" : "Checking weather"

  return (
    <PublicShell>
      <main className="grid gap-6">
        <AmbientHero priority>
          <p className="text-sm font-medium text-[#FFB347]">{greetingFor(clock)}</p>
          <h1 className="mt-1 max-w-xl text-5xl font-semibold tracking-[-0.04em] text-white sm:text-6xl">RJ Lab</h1>
          <p className="mt-3 max-w-md text-sm leading-6 text-white/75">
            Projects and operations in Fort Lauderdale. The private desk stays behind the lock.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href="/portal" className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F4EDE4] px-5 text-sm font-medium text-[#121218] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
              <Lock className="size-4" />
              Unlock portal
            </Link>
            <span className="rounded-full border border-white/20 bg-black/25 px-3 py-2 text-sm text-white backdrop-blur-xl">
              <span className="nums font-semibold text-[#FFB347]">{temp}</span>
              <span className="ml-2">{summary}</span>
            </span>
          </div>
        </AmbientHero>

        <ZoneClocks now={now} />
        {error && !weather ? <p className="text-sm text-[#FFD7A1]">Weather link dropped. The clocks stay up.</p> : null}

        <section className="grid gap-4 md:grid-cols-2">
          <PhotoCard
            src={ART.desk}
            alt="A quiet modern workspace"
            eyebrow="RJ"
            title="Projects & Operations"
            detail="Fort Lauderdale. LinkedIn and X live on the card."
            aspect="aspect-[16/11]"
          />
          <div className="grid content-end gap-3">
            <div className="flex flex-wrap gap-2">
              <a className="inline-flex h-11 items-center rounded-full border border-white/15 bg-white/8 px-4 text-sm backdrop-blur-xl" href="https://www.linkedin.com/in/rjrmt/" target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="inline-flex h-11 items-center rounded-full border border-white/15 bg-white/8 px-4 text-sm backdrop-blur-xl" href="https://x.com/RamautarRj" target="_blank" rel="noopener noreferrer">
                X
              </a>
              <Link href="/games" className="inline-flex h-11 items-center rounded-full border border-white/15 bg-white/8 px-4 text-sm backdrop-blur-xl">
                Games
              </Link>
            </div>
            {games.map((game) => (
              <PhotoCard
                key={game.id}
                src={ART.arcade}
                alt="A crowd under stage lights and confetti"
                eyebrow={game.status}
                title={game.title}
                detail={game.summary}
                href="/games"
                aspect="aspect-[16/10]"
              />
            ))}
          </div>
        </section>
      </main>
    </PublicShell>
  )
}

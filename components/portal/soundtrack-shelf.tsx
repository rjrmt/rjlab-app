"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

import { SOUNDTRACKS, appleMusicSearch, trackSearch, type Soundtrack } from "@/lib/soundtracks"
import { cn } from "@/lib/utils"

export function SoundtrackShelf() {
  return (
    <div className="glass-card min-w-0 rounded-[28px] bg-[#141214] p-4 sm:p-5">
      <div className="flex items-end justify-between gap-3 px-1">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">Listen</p>
          <h3 className="mt-1 text-[22px] font-semibold tracking-[-0.03em] text-[#F5F5F7]">Soundtracks</h3>
        </div>
        <Link href="/portal/lifestyle#soundtracks" className="grid h-11 place-items-center rounded-full px-3 text-[15px] text-[#F5F5F7]">
          Open
        </Link>
      </div>
      <ul className="mt-4 flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-1">
        {SOUNDTRACKS.map((playlist) => (
          <li key={playlist.id} className="w-[148px] shrink-0 snap-start">
            <Link href={`/portal/lifestyle?playlist=${playlist.id}#soundtracks`} className="block">
              <Cover playlist={playlist} />
              <p className="mt-2 line-clamp-2 text-[15px] leading-5 font-semibold tracking-[-0.02em] text-[#F5F5F7]">{playlist.title}</p>
              <p className="mt-0.5 text-[13px] text-[#A1A1AA]">{playlist.mood}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SoundtrackPlayer({ initialPlaylist }: { initialPlaylist?: string }) {
  const start = SOUNDTRACKS.find((playlist) => playlist.id === initialPlaylist)?.id ?? SOUNDTRACKS[0].id
  const [activeId, setActiveId] = useState(start)
  const active = SOUNDTRACKS.find((playlist) => playlist.id === activeId) ?? SOUNDTRACKS[0]

  function choose(id: string) {
    setActiveId(id)
    const url = new URL(window.location.href)
    url.searchParams.set("playlist", id)
    url.hash = "soundtracks"
    window.history.replaceState(null, "", url)
  }

  return (
    <section id="soundtracks" className="grid gap-4" aria-label="Soundtracks and playlists">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">Listen</p>
        <h2 className="mt-1 text-[28px] font-semibold tracking-[-0.03em] text-[#F5F5F7]">Soundtracks</h2>
        <p className="mt-1 max-w-xl text-[15px] leading-6 text-[#D4D4D8]">
          Four moods for the day. Nothing plays in the desk. Each title opens a search in Apple Music.
        </p>
      </div>
      <ul className="flex min-w-0 snap-x snap-mandatory gap-4 overflow-x-auto pb-1">
        {SOUNDTRACKS.map((playlist) => {
          const selected = playlist.id === active.id
          return (
            <li key={playlist.id} className="w-[148px] shrink-0 snap-start sm:w-[168px]">
              <button type="button" className="w-full text-left" aria-pressed={selected} onClick={() => choose(playlist.id)}>
                <Cover playlist={playlist} selected={selected} />
                <p className="mt-2 line-clamp-2 text-[15px] leading-5 font-semibold tracking-[-0.02em]">{playlist.title}</p>
                <p className="mt-0.5 text-[13px] text-[#A1A1AA]">{playlist.mood}</p>
              </button>
            </li>
          )
        })}
      </ul>
      <Player playlist={active} />
    </section>
  )
}

function Cover({ playlist, selected = false }: { playlist: Soundtrack; selected?: boolean }) {
  return (
    <span className={cn("relative block aspect-square overflow-hidden rounded-2xl bg-black", selected && "ring-2 ring-[#FA2D48] ring-offset-2 ring-offset-[#0B0B0F]")}>
      <Image src={playlist.image} alt={playlist.alt} fill sizes="168px" className="object-cover" loading="eager" />
    </span>
  )
}

function Player({ playlist }: { playlist: Soundtrack }) {
  return (
    <article className="relative overflow-hidden rounded-[28px] ring-1 ring-white/12">
      <Image src={playlist.image} alt="" fill sizes="100vw" className="scale-110 object-cover blur-3xl" />
      <div className="absolute inset-0 bg-[#0B0B0F]/78" />
      <div className="relative grid gap-6 p-5 sm:p-6 lg:grid-cols-[240px_1fr] lg:items-start">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-2xl shadow-[0_24px_50px_rgba(0,0,0,0.45)]">
            <Image src={playlist.image} alt={playlist.alt} fill sizes="240px" className="object-cover" />
          </div>
          <p className="mt-4 text-[11px] font-semibold tracking-[0.16em] text-[#A1A1AA] uppercase">{playlist.mood}</p>
          <h3 className="mt-1 text-[22px] leading-7 font-semibold tracking-[-0.03em] text-[#F5F5F7]">{playlist.title}</h3>
          <p className="mt-2 text-[15px] leading-6 text-[#D4D4D8]">{playlist.note}</p>
          <a
            href={appleMusicSearch(playlist.title)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex h-11 items-center rounded-full bg-[#F5F5F7] px-4 text-[15px] font-semibold text-[#121214]"
          >
            Open in Apple Music
          </a>
        </div>
        <ol className="divide-y divide-white/10">
          {playlist.tracks.map((track, index) => (
            <li key={`${track.title}-${track.artist}`} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="nums w-6 pt-0.5 text-[15px] text-[#A1A1AA]">{index + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[17px] font-medium tracking-[-0.02em] text-[#F5F5F7]">{track.title}</span>
                  <span className="block truncate text-[13px] text-[#A1A1AA]">{track.artist}</span>
                </span>
              </div>
              <a
                href={trackSearch(track)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-[#F5F5F7] px-4 text-[13px] font-semibold text-[#121214]"
              >
                Open in Apple Music
              </a>
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}

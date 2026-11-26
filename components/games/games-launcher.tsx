"use client"

import { useState } from "react"

import { HudFrame, Kicker, PrivateVeil, StatusDot } from "@/components/hud-frame"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { LabGame } from "@/lib/games"
import type { PinnedGame } from "@/lib/types"
import { cn } from "@/lib/utils"

export function GamesLauncher({
  games,
  pinned,
  privacy,
  onAdd,
  onRemove,
}: {
  games: LabGame[]
  pinned: PinnedGame[]
  privacy: boolean
  onAdd: (input: { title: string; href: string; note: string }) => Promise<boolean>
  onRemove: (id: string) => Promise<boolean>
}) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [href, setHref] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const event = games.find((game) => game.event)?.event

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError("")
    const ok = await onAdd({ title, href, note })
    if (!ok) {
      setError("Use a title and an http(s) link.")
      return
    }
    setTitle("")
    setHref("")
    setNote("")
    setOpen(false)
  }

  return (
    <HudFrame className="p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <Kicker tone="amber">Arcade</Kicker>
          <h2 className="text-sm font-medium">Games & Live Events</h2>
        </div>
        <StatusDot live={games.some((game) => game.status === "live")} />
      </div>
      {event ? (
        <p className="mt-2 border border-amber-200/30 bg-amber-200/10 px-2 py-1.5 text-sm">
          {event.title}
          <span className="mt-0.5 block font-mono text-[10px] tracking-wide text-amber-100/70">{event.when}</span>
        </p>
      ) : (
        <p className="mt-2 text-xs text-cyan-50/55">No live event posted. Launch links stay armed.</p>
      )}
      <ul className="mt-3 grid gap-3">
        {games.map((game) => (
          <li key={game.id} className="border border-white/8 bg-black/20 p-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium">{game.title}</p>
                <p className="text-xs leading-5 text-cyan-50/65">{game.summary}</p>
              </div>
              <span className="font-mono text-[10px] tracking-[0.16em] text-cyan-200/80 uppercase">{game.status}</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {game.launches.map((launch) => (
                <a
                  key={launch.id}
                  href={launch.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ variant: launch.id === "play" ? "default" : "outline" }),
                    "h-11 px-1 text-center text-[11px] whitespace-normal",
                  )}
                >
                  {launch.label}
                </a>
              ))}
            </div>
            {game.mirror ? (
              <a
                href={game.mirror}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 block font-mono text-[10px] tracking-wide text-cyan-100/50 hover:text-cyan-100"
              >
                Also · {hostOf(game.mirror)}
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <div className="mt-3 border-t border-white/8 pt-3">
        <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-100/50">PINNED ON THIS BOARD</p>
        <PrivateVeil on={privacy}>
          {pinned.length === 0 ? (
            <p className="mt-2 text-xs text-cyan-50/55">No extra games pinned. Permanent games belong in lib/games.ts.</p>
          ) : (
            <ul className="mt-2 grid gap-2">
              {pinned.map((game) => (
                <li key={game.id} className="flex items-start justify-between gap-2 text-sm">
                  <a href={game.href} target="_blank" rel="noopener noreferrer" className="hover:text-cyan-100">
                    <span className="block font-medium">{game.title}</span>
                    <span className="font-mono text-[10px] text-cyan-50/50">{hostOf(game.href)}</span>
                  </a>
                  <Button type="button" variant="ghost" className="h-9 px-2" onClick={() => void onRemove(game.id)}>
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </PrivateVeil>
        <Button type="button" variant="outline" className="mt-3 h-11 w-full" onClick={() => setOpen(true)}>
          Add game
        </Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pin a game</DialogTitle>
            <DialogDescription>
              This link stays on the private board. It does not appear on the public page. Add a lasting game in lib/games.ts.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-3">
            <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title" className="h-11" maxLength={80} />
            <Input value={href} onChange={(event) => setHref(event.target.value)} placeholder="https://" className="h-11" inputMode="url" />
            <Input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Note, optional" className="h-11" maxLength={140} />
            {error ? <p className="text-sm text-amber-200">{error}</p> : null}
            <DialogFooter className="bg-transparent">
              <Button type="submit" className="h-11">
                Pin game
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </HudFrame>
  )
}

function hostOf(href: string): string {
  try {
    return new URL(href).host
  } catch {
    return href
  }
}

"use client"

import { useState } from "react"

import { HudFrame, Kicker, PrivateVeil } from "@/components/hud-frame"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import type { FeedItem, NoteItem } from "@/lib/types"

export function ActionPad({
  feed,
  notes,
  privacy,
  sync,
  onNote,
  onPriority,
  onRefresh,
  onRemoveNote,
}: {
  feed: FeedItem[]
  notes: NoteItem[]
  privacy: boolean
  sync: string
  onNote: (text: string) => Promise<boolean>
  onPriority: (title: string) => Promise<boolean>
  onRefresh: () => Promise<void>
  onRemoveNote: (id: string) => Promise<boolean>
}) {
  return (
    <HudFrame className="p-5 sm:p-6">
      <Kicker>Touch</Kicker>
      <h2 className="text-sm font-medium">Action pad & bot feed</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Composer label="Add note" title="Quick note" placeholder="Hidden in privacy mode" onSubmit={onNote} />
        <Composer label="Add priority" title="New priority" placeholder="Visible on the board" onSubmit={onPriority} />
        <Button type="button" variant="outline" className="h-12" onClick={() => void onRefresh()}>
          Refresh
        </Button>
      </div>
      {sync ? <p className="mt-2 text-xs text-amber-100/80">{sync}</p> : null}
      <PrivateVeil on={privacy}>
        {notes.length > 0 ? (
          <ul className="mt-3 grid gap-1">
            {notes.map((note) => (
              <li key={note.id} className="flex items-start justify-between gap-2 text-sm">
                <span>{note.text}</span>
                <button type="button" className="font-mono text-[10px] text-cyan-100/50" onClick={() => void onRemoveNote(note.id)}>
                  Clear
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <ul className="mt-3 grid gap-2">
          {feed.length === 0 ? <li className="text-sm text-cyan-50/55">Waiting for Neo, Ops, and Ace.</li> : null}
          {feed.slice(0, 6).map((item) => (
            <li key={item.id} className="border-b border-white/6 pb-2">
              <p className="font-mono text-[10px] tracking-[0.16em] text-cyan-200/70 uppercase">{item.bot}</p>
              <p className="text-sm leading-5">{item.message}</p>
            </li>
          ))}
        </ul>
      </PrivateVeil>
    </HudFrame>
  )
}

function Composer({
  label,
  title,
  placeholder,
  onSubmit,
}: {
  label: string
  title: string
  placeholder: string
  onSubmit: (value: string) => Promise<boolean>
}) {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState("")
  const [error, setError] = useState("")

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    const ok = await onSubmit(value)
    if (!ok) {
      setError("That did not save.")
      return
    }
    setValue("")
    setError("")
    setOpen(false)
  }

  return (
    <>
      <Button type="button" variant="outline" className="h-12 whitespace-normal" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{placeholder}</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="grid gap-3">
            <Input value={value} onChange={(event) => setValue(event.target.value)} className="h-11" maxLength={200} autoFocus />
            {error ? <p className="text-sm text-amber-200">{error}</p> : null}
            <DialogFooter className="bg-transparent">
              <Button type="submit" className="h-11">
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}

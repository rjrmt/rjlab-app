"use client"

import { PhotoCard } from "@/components/visual/photo-card"
import { ART } from "@/lib/art"
import { ActionPad } from "@/components/portal/action-pad"
import { usePortal } from "@/components/portal/portal-provider"
import { LabTile, SavingsTile } from "@/components/portal/tiles"

export function LabBoard() {
  const portal = usePortal()
  const { state, privacy, sync, mutate, refresh } = portal

  return (
      <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-12">
        <div className="lg:col-span-12">
          <PhotoCard
            src={ART.lab}
            alt="A laptop on a wooden desk"
            eyebrow="Lab"
            title="Workshop and runway"
            detail="From $15,000 toward $30,000, and the next build on the bench."
            aspect="aspect-[16/6]"
          />
        </div>
        <div className="lg:col-span-6">
          <SavingsTile savings={state.savings} privacy={privacy} />
        </div>
        <div className="lg:col-span-6">
          <LabTile items={state.queue} />
        </div>
        <div className="lg:col-span-12">
          <ActionPad
            feed={state.feed}
            notes={state.notes}
            privacy={privacy}
            sync={sync}
            onNote={(text) => mutate({ action: "add-note", text })}
            onPriority={(title) => mutate({ action: "add-priority", title })}
            onRefresh={() => refresh(true)}
            onRemoveNote={(id) => mutate({ action: "remove-note", id })}
          />
        </div>
      </div>
  )
}

"use client"

import { ActionPad } from "@/components/portal/action-pad"
import { usePortal } from "@/components/portal/portal-provider"
import { LabTile, SavingsTile } from "@/components/portal/tiles"
import { SpatialStage } from "@/components/spatial/flow-deck"

export function LabBoard() {
  const portal = usePortal()
  const { state, privacy, sync, mutate, refresh } = portal

  return (
    <SpatialStage>
      <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-12">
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
    </SpatialStage>
  )
}

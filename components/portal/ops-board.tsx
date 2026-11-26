"use client"

import { ActionPad } from "@/components/portal/action-pad"
import { usePortal } from "@/components/portal/portal-provider"
import { LalyTile, PriorityBoard, ScheduleBoard, WeatherBanner } from "@/components/portal/tiles"
import { SpatialStage } from "@/components/spatial/flow-deck"

export function OpsBoard() {
  const portal = usePortal()
  const { state, privacy, weather, pulse, sync, mutate, refresh } = portal

  return (
    <SpatialStage>
      <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <PriorityBoard
            items={state.priorities}
            privacy={privacy}
            onToggle={(id) => void mutate({ action: "toggle-priority", id })}
          />
        </div>
        <div className="lg:col-span-5">
          <ScheduleBoard items={state.schedule} />
        </div>
        <div className="lg:col-span-7">
          <LalyTile items={state.activations} privacy={privacy} />
        </div>
        <div className="lg:col-span-5">
          <WeatherBanner weather={weather} alerts={pulse?.alerts ?? []} />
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

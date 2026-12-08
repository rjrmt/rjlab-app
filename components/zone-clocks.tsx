"use client"

import { US_ZONES, formatZoneClock } from "@/lib/time"

export function ZoneClocks({ now }: { now: Date | null }) {
  return (
    <div className="widget grid grid-cols-4 gap-1 p-2" aria-label="US time zones">
      {US_ZONES.map((zone) => (
        <div key={zone.id} className="rounded-[22px] px-2 py-3 text-center sm:px-3">
          <p className="text-[11px] font-medium text-[#86868b]">{zone.label}</p>
          <p className="nums mt-1 text-[15px] font-semibold tracking-tight whitespace-nowrap sm:text-2xl">
            {now ? formatZoneClock(now, zone.zone) : "—"}
          </p>
          <p className="mt-1 hidden text-[11px] text-[#86868b] sm:block">{zone.city}</p>
        </div>
      ))}
    </div>
  )
}

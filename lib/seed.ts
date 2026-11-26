import "server-only"

import { SAMPLE_HEALTH } from "@/lib/health"
import type { CommandState } from "@/lib/types"

/** Clearly labeled starter board. A successful /api/briefing push clears `example`. */
export const SEED_STATE: CommandState = {
  revision: 1,
  example: true,
  headline: "Fit-check the bench PSU enclosure before the shop opens.",
  updatedAt: "2026-11-26T15:00:00.000Z",
  priorities: [
    {
      id: "p-shipment",
      title: "Confirm the Laly shipment watch before the carrier cutoff",
      detail: "Example. FLL inbound, Friday cutoff.",
      done: false,
      sensitive: true,
      source: "ops",
    },
    {
      id: "p-psu",
      title: "Fit-check the bench PSU enclosure",
      detail: "Example workshop block. Panels are on the bench.",
      done: false,
      sensitive: false,
      source: "neo",
    },
    {
      id: "p-las-olas",
      title: "Hold Thursday evening for Las Olas",
      detail: "Example. Walk if the evening stays dry.",
      done: false,
      sensitive: false,
      source: "ace",
    },
  ],
  schedule: [
    { id: "s-open", time: "07:10", title: "Lab open and weather check", place: "Fort Lauderdale" },
    { id: "s-ops", time: "09:00", title: "Ops notes", place: "Desk" },
    { id: "s-vendor", time: "13:30", title: "Vendor follow-up", place: "Phone" },
    { id: "s-date", time: "18:40", title: "Date-night hold", place: "Las Olas" },
    { id: "s-down", time: "22:30", title: "Wind down", place: "Bedroom" },
  ],
  activations: [
    {
      id: "a-pallet",
      label: "Laly · FLL inbound pallet 14",
      kind: "shipment",
      status: "watch",
      deadline: "Fri cutoff",
      detail: "Example watch. No customs hold on this starter board.",
    },
    {
      id: "a-docs",
      label: "Laly · document set",
      kind: "activation",
      status: "active",
      deadline: "Today",
      detail: "Example. The packet is drafted, not filed.",
    },
    {
      id: "a-window",
      label: "Laly · carrier window",
      kind: "deadline",
      status: "hold",
      deadline: "16:00 ET",
      detail: "Example hold until the pallet scan posts.",
    },
  ],
  savings: {
    goal: 30000,
    current: 15000,
    targetLabel: "Summer 2027",
    note: "Starter figure. A webhook from Ace replaces it.",
  },
  queue: [
    {
      id: "q-psu",
      lane: "workshop",
      title: "Bench PSU enclosure",
      when: "Next shop block",
      detail: "Example build. Dry-fit the panels and mark the switch cutout.",
    },
    {
      id: "q-lasolas",
      lane: "date",
      title: "Las Olas riverfront walk",
      when: "Thursday evening",
      detail: "Example. Hollywood Beach broadwalk is the weather backup.",
    },
    {
      id: "q-nsu",
      lane: "date",
      title: "NSU Art Museum, then Flagler",
      when: "Queued",
      detail: "Example. Second in the South Florida queue.",
    },
  ],
  feed: [
    {
      id: "f-neo",
      bot: "neo",
      message: "Example. Morning stack is staged with three priorities.",
      at: "2026-11-26T14:05:00.000Z",
    },
    {
      id: "f-ops",
      bot: "ops",
      message: "Example. FLL-14 is still on watch. No customs hold in the starter data.",
      at: "2026-11-26T14:12:00.000Z",
    },
    {
      id: "f-ace",
      bot: "ace",
      message: "Example. Thursday evening is clear after 18:30.",
      at: "2026-11-26T14:20:00.000Z",
    },
  ],
  notes: [],
  pinnedGames: [],
  health: structuredClone(SAMPLE_HEALTH),
}

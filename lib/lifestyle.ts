import { ART } from "@/lib/art"

export type MealSlot = "Breakfast" | "Lunch" | "Dinner"

export type MealPick = {
  id: string
  slot: MealSlot
  title: string
  detail: string
  tags: string[]
  image: string
  alt: string
}

export type DatePick = {
  id: string
  title: string
  kind: string
  detail: string
  image: string
  alt: string
}

/** Editorial suggestions for decision fatigue. These are not logged meals or reservations. */
export const MEAL_PICKS: MealPick[] = [
  {
    id: "breakfast-yogurt",
    slot: "Breakfast",
    title: "Yogurt and strawberries",
    detail: "Two minutes. High protein. No stove.",
    tags: ["Quick", "High-Protein"],
    image: ART.yogurt,
    alt: "Jars of yogurt topped with strawberries",
  },
  {
    id: "lunch-ribs",
    slot: "Lunch",
    title: "Glazed ribs",
    detail: "One plate. High protein. Skip the second decision.",
    tags: ["High-Protein", "Takeout"],
    image: ART.ribs,
    alt: "Glazed ribs on a wooden board with tomatoes",
  },
  {
    id: "dinner-salmon",
    slot: "Dinner",
    title: "Salmon and salsa",
    detail: "One pan. Done in twenty minutes.",
    tags: ["High-Protein", "Cook"],
    image: ART.salmon,
    alt: "Seared salmon with cucumber salsa",
  },
]

export const DATE_PICKS: DatePick[] = [
  {
    id: "las-olas",
    title: "Las Olas riverfront walk",
    kind: "Out",
    detail: "Meet Ines on the river. Walk toward the beach if the evening stays dry.",
    image: ART.palms,
    alt: "Palm trees and towers along a South Florida beach",
  },
  {
    id: "happy-hour",
    title: "Intracoastal happy hour",
    kind: "Happy hour",
    detail: "One place, one round, a fixed end time. No second decision.",
    image: ART.cocktail,
    alt: "A cocktail on a bar at dusk",
  },
  {
    id: "movie",
    title: "Movie night",
    kind: "In",
    detail: "Pick one apartment. One film. They do not live together, so the plan is the visit.",
    image: ART.cinema,
    alt: "A cinema screen in a dark theater",
  },
  {
    id: "broadwalk",
    title: "Hollywood Beach at sunset",
    kind: "Out",
    detail: "The weather backup when Las Olas is wet.",
    image: ART.waterfront,
    alt: "A candlelit table by the water",
  },
]

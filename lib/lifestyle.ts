export type MealSlot = "Breakfast" | "Lunch" | "Dinner"

export type MealPick = {
  id: string
  slot: MealSlot
  title: string
  detail: string
  tags: string[]
}

export type DatePick = {
  id: string
  title: string
  kind: string
  detail: string
}

/** Editorial suggestions for decision fatigue. These are not logged meals or reservations. */
export const MEAL_PICKS: MealPick[] = [
  {
    id: "breakfast-yogurt",
    slot: "Breakfast",
    title: "Greek yogurt, berries, honey",
    detail: "Two minutes. High protein. No stove.",
    tags: ["Quick", "High-Protein"],
  },
  {
    id: "lunch-bowl",
    slot: "Lunch",
    title: "Chicken rice bowl",
    detail: "Rotisserie chicken, rice, greens, hot sauce.",
    tags: ["High-Protein", "Takeout"],
  },
  {
    id: "dinner-salmon",
    slot: "Dinner",
    title: "Salmon and a salad",
    detail: "One pan. Done in twenty minutes.",
    tags: ["High-Protein", "Cook"],
  },
]

export const DATE_PICKS: DatePick[] = [
  {
    id: "las-olas",
    title: "Las Olas riverfront walk",
    kind: "Out",
    detail: "Meet Ines on the river. Walk toward the beach if the evening stays dry.",
  },
  {
    id: "happy-hour",
    title: "Intracoastal happy hour",
    kind: "Happy hour",
    detail: "One place, one round, a fixed end time. No second decision.",
  },
  {
    id: "movie",
    title: "Movie night",
    kind: "In",
    detail: "Pick one apartment. One film. They do not live together, so the plan is the visit.",
  },
  {
    id: "broadwalk",
    title: "Hollywood Beach at sunset",
    kind: "Out",
    detail: "The weather backup when Las Olas is wet.",
  },
]

"use client"

import { HudFrame } from "@/components/hud-frame"
import { usePortal } from "@/components/portal/portal-provider"
import { DATE_PICKS, MEAL_PICKS } from "@/lib/lifestyle"

export function LifestyleBoard() {
  const dates = usePortal().state.queue.filter((item) => item.lane === "date")
  return (
    <div className="mx-auto grid max-w-5xl gap-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Lifestyle</h1>
        <p className="mt-1 max-w-xl text-sm text-white/55">
          A short menu so the day does not stall on food or plans. Suggestions, not reservations.
        </p>
      </header>
      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-white/70">Meals</h2>
        <div className="grid gap-3 lg:grid-cols-3">
          {MEAL_PICKS.map((meal) => (
            <HudFrame key={meal.id} className="p-5">
              <p className="text-xs text-[#FFB347]">{meal.slot}</p>
              <h3 className="mt-2 text-lg font-semibold">{meal.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/60">{meal.detail}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {meal.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-white/8 px-2.5 py-1 text-xs text-white/70">
                    {tag}
                  </span>
                ))}
              </div>
            </HudFrame>
          ))}
        </div>
      </section>
      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-white/70">Date nights · RJ & Ines</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {DATE_PICKS.map((pick) => (
            <HudFrame key={pick.id} className="p-5">
              <p className="text-xs text-[#E056FD]">{pick.kind}</p>
              <h3 className="mt-2 text-lg font-semibold">{pick.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/60">{pick.detail}</p>
            </HudFrame>
          ))}
        </div>
        {dates.length > 0 ? (
          <HudFrame className="p-5">
            <p className="text-sm font-medium">On the board</p>
            <ul className="mt-3 grid gap-2">
              {dates.map((item) => (
                <li key={item.id} className="text-sm">
                  <span className="font-medium">{item.title}</span>
                  <span className="ml-2 text-white/45">{item.when}</span>
                </li>
              ))}
            </ul>
          </HudFrame>
        ) : null}
      </section>
    </div>
  )
}

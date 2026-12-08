"use client"

import { SoundtrackPlayer } from "@/components/portal/soundtrack-shelf"
import { usePortal } from "@/components/portal/portal-provider"
import { PhotoCard } from "@/components/visual/photo-card"
import { DATE_PICKS, MEAL_PICKS } from "@/lib/lifestyle"

export function LifestyleBoard({ initialPlaylist }: { initialPlaylist?: string }) {
  const dates = usePortal().state.queue.filter((item) => item.lane === "date")
  return (
    <div className="mx-auto grid max-w-6xl gap-8">
      <header>
        <p className="text-sm font-medium text-[#6e6e73]">Fort Lauderdale</p>
        <h1 className="mt-1 text-[34px] font-semibold tracking-[-0.03em] text-[#1d1d1f]">Lifestyle</h1>
        <p className="mt-2 max-w-xl text-[17px] leading-7 text-[#6e6e73]">
          A short menu so the day does not stall. Suggestions, not reservations.
        </p>
      </header>
      <SoundtrackPlayer initialPlaylist={initialPlaylist} />
      <section className="grid gap-4">
        <h2 className="text-sm font-semibold text-[#6e6e73]">Meals</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {MEAL_PICKS.map((meal) => (
            <PhotoCard
              key={meal.id}
              src={meal.image}
              alt={meal.alt}
              eyebrow={meal.slot}
              title={meal.title}
              detail={meal.detail}
              tags={meal.tags}
              aspect="aspect-[4/5]"
            />
          ))}
        </div>
      </section>
      <section className="grid gap-4">
        <h2 className="text-sm font-semibold text-[#6e6e73]">Date nights · RJ & Ines</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {DATE_PICKS.map((pick) => (
            <PhotoCard
              key={pick.id}
              src={pick.image}
              alt={pick.alt}
              eyebrow={pick.kind}
              title={pick.title}
              detail={pick.detail}
              aspect="aspect-[16/11]"
            />
          ))}
        </div>
        {dates.length > 0 ? (
          <div className="widget p-5">
            <p className="text-sm font-medium">On the board</p>
            <ul className="mt-3 grid gap-2">
              {dates.map((item) => (
                <li key={item.id} className="text-sm">
                  <span className="font-medium">{item.title}</span>
                  <span className="ml-2 text-[#86868b]">{item.when}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </div>
  )
}

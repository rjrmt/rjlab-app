import { buttonVariants } from "@/components/ui/button"
import { HudFrame, Kicker, StatusDot } from "@/components/hud-frame"
import type { LabGame } from "@/lib/games"
import { cn } from "@/lib/utils"

export function GamesShowcase({ games }: { games: LabGame[] }) {
  return (
    <HudFrame className="p-5 sm:p-6">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <Kicker tone="amber">Arcade</Kicker>
          <h2 className="text-sm font-medium tracking-wide">Games</h2>
        </div>
        <StatusDot live={games.some((game) => game.status === "live")} />
      </div>
      {games.length === 0 ? (
        <p className="text-sm text-[#6e6e73]">No public games are listed.</p>
      ) : (
        <ul className="grid gap-3">
          {games.map((game) => (
            <li key={game.id} className="border border-black/10 bg-[#f5f5f7] p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-medium">{game.title}</p>
                  <p className="mt-1 text-sm leading-5 text-[#6e6e73]">{game.summary}</p>
                </div>
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#6e6e73] uppercase">
                  {game.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {game.launches.map((launch) => (
                  <a
                    key={launch.id}
                    href={launch.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: launch.id === "play" ? "default" : "outline" }),
                      "h-9 px-3",
                    )}
                  >
                    {launch.label}
                  </a>
                ))}
              </div>
              <p className="mt-3 font-mono text-[10px] tracking-wide text-[#86868b]">
                {hostOf(game.href)}
                {game.mirror ? `  ·  also ${hostOf(game.mirror)}` : ""}
              </p>
            </li>
          ))}
        </ul>
      )}
    </HudFrame>
  )
}

function hostOf(href: string): string {
  try {
    return new URL(href).host
  } catch {
    return href
  }
}

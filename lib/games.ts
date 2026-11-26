export type GameLaunch = {
  id: string
  label: string
  href: string
}

export type LabGame = {
  id: string
  title: string
  summary: string
  status: "live" | "beta" | "soon"
  /** Included on the public front page. Portal lists every catalog game. */
  public: boolean
  /** Primary enter link, usually Play. */
  href: string
  /** The other known host, when it differs from the launch host. */
  mirror?: string
  launches: GameLaunch[]
  /** Optional live-event line. Leave unset when nothing is scheduled. */
  event?: {
    title: string
    when: string
  }
}

/**
 * Lab game catalog. Call from server components and pass the result into client UI.
 *
 * Add a game by appending an object inside `labGames()`:
 * `{ id, title, summary, status, public, href, launches }`.
 * Set `public: false` to keep it on the portal launcher only.
 *
 * Laly Live hosts:
 * - `LALY_LIVE_URL` — launch host for Play, TV Board, and Host Console.
 *   When unset, launches use the Vercel deployment that is serving today.
 * - `LALY_LIVE_MIRROR` — alternate host shown beside the launch host.
 * - `LALY_LIVE_PLAY_PATH` (default `/play`)
 * - `LALY_LIVE_TV_PATH` (default `/tv`)
 * - `LALY_LIVE_HOST_PATH` (default `/host`)
 */
export function labGames(): LabGame[] {
  return [
    lalyLive(),
  ]
}

export function publicGames(): LabGame[] {
  return labGames().filter((game) => game.public)
}

function lalyLive(): LabGame {
  const canonical = strip(readEnv("LALY_LIVE_URL") ?? "https://live.rjlab.app")
  const mirror = strip(readEnv("LALY_LIVE_MIRROR") ?? "https://laly-live.vercel.app")
  const launchHost = readEnv("LALY_LIVE_URL") ? canonical : mirror
  const play = join(launchHost, readEnv("LALY_LIVE_PLAY_PATH") ?? "/play")
  const tv = join(launchHost, readEnv("LALY_LIVE_TV_PATH") ?? "/tv")
  const host = join(launchHost, readEnv("LALY_LIVE_HOST_PATH") ?? "/host")
  const alternate = launchHost === canonical ? mirror : canonical

  return {
    id: "laly-live",
    title: "Laly Live",
    summary: "Room-scale live game. A phone is the buzzer. The TV board and the host console stay with the room.",
    status: "live",
    public: true,
    href: play,
    mirror: alternate === launchHost ? undefined : alternate,
    launches: [
      { id: "play", label: "Play", href: play },
      { id: "tv", label: "TV Board", href: tv },
      { id: "host", label: "Host Console", href: host },
    ],
  }
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value ? value : undefined
}

function strip(url: string): string {
  return url.replace(/\/+$/, "")
}

function join(base: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  return `${strip(base)}${path.startsWith("/") ? path : `/${path}`}`
}

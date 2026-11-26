# RJ Lab Command Center

Public telemetry for [rjlab.app](https://rjlab.app), and the private board that runs fullscreen on the bedroom Surface.

The public desk (`/`) is a dark World Monitor-style command deck: Fort Lauderdale weather, UTC and Eastern clocks, a spatial telemetry globe, South Florida NWS alerts, and the featured arcade. `/games` is the public games hub. The portal (`/portal`) is RJ-only, with dedicated pages for operations, the lab, and the games console. It changes with the time of day, blurs sensitive tiles when guests are in the room, and takes live updates from Neo, Ops, and Ace.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4317](http://127.0.0.1:4317).

```bash
npm run typecheck
npm run build
```

## Environment

Copy `.env.example` to `.env.local`. In development, empty command-center secrets fall back to the values below. In production those fallbacks are off: login and the webhook fail closed until the variables are set.

| Variable | Role |
| --- | --- |
| `COMMAND_CENTER_PIN` | Portal PIN. Dev default when unset: `246810`. |
| `COMMAND_CENTER_SESSION_SECRET` | HMAC key for the session cookie. At least 16 characters. Dev default when unset: `dev-only-session-secret-change-me`. |
| `COMMAND_CENTER_WEBHOOK_SECRET` | Bearer token for `POST /api/briefing`. At least 16 characters. Dev default when unset: `dev-only-webhook-secret-change-me`. |
| `COMMAND_CENTER_COOKIE_SECURE` | Optional `true` or `false`. Otherwise the cookie is `Secure` only when `x-forwarded-proto` is `https`. |
| `LALY_LIVE_URL` | Host used for Laly Live launch buttons. When unset, buttons use `https://laly-live.vercel.app`. Set this to `https://live.rjlab.app` once that host is attached. |
| `LALY_LIVE_MIRROR` | Alternate host shown on the game card. Default `https://laly-live.vercel.app`. |
| `LALY_LIVE_PLAY_PATH` | Default `/play`. |
| `LALY_LIVE_TV_PATH` | Default `/tv`. |
| `LALY_LIVE_HOST_PATH` | Default `/host`. |
| `SUPABASE_URL` | Server-only project URL. When unset, captures, the reading list, workouts, and Whoop storage stay on this browser. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for the `command_center` schema. Never expose it to the client. |
| `WHOOP_CLIENT_ID` | Whoop OAuth client. When unset, Connect Whoop explains the setup instead of failing. |
| `WHOOP_CLIENT_SECRET` | Whoop token exchange, refresh, revoke, and webhook signature. |
| `WHOOP_REDIRECT_URI` | Optional. Production defaults to `https://www.rjlab.app/api/whoop/callback`. Connect and the callback use the same value. |

## Public and private

Public routes never import the board store:

- `/` public front desk
- `/games` public games hub
- `/api/public/weather` (Open-Meteo, no key)
- `/api/public/pulse` (USGS M4.5+ and the NWS point alert for Fort Lauderdale)

If the weather feed is down, the card says so. The clocks stay up.

Private routes check a signed HttpOnly `SameSite=Lax` cookie named `rj_cc_session`:

- `proxy.ts` redirects `/portal` and every `/portal/*` route to `/login` and rejects private APIs with 401. `POST /api/briefing` stays on the webhook secret. `POST /api/whoop/webhook` stays on the Whoop signature. In Next.js 16 this file is the network boundary that used to be called middleware.
- The portal layout, `/api/state`, and `/api/news` verify the same cookie again before reading private data.

Private pages:

- `/portal` categorized bento: today, health, lifestyle, soundtracks, the paper, savings, and games
- `/portal/health` Whoop-style recovery, strain, sleep performance, and a zone-based workout
- `/portal/lifestyle` meal picks and Fort Lauderdale date-night suggestions
- `/portal/news` the in-app newspaper: Local, US, and World
- `/portal/ops` Laly watches, priorities, schedule, and the bot feed
- `/portal/lab` savings toward $30,000, workshop queue, and date night
- `/portal/games` Laly Live launcher and pinned games
- `/portal/more` the iPhone list for ops, lab, and games

The cookie lasts 30 days so the Surface can stay unlocked. Log out from the portal header.

## Display modes

America/New_York, with a manual override that sticks in the `rj_cc_mode` cookie:

| Mode | Hours | What you see |
| --- | --- | --- |
| Morning Briefing | 5:00 AM – 11:59 AM | Priorities first, then schedule and the weather banner. |
| Active Ops | 12:00 PM – 10:29 PM | Full board. |
| Night Clock | 10:30 PM – 4:59 AM | Dim red clock and tomorrow's lead headline. Sleep is 11:00 PM. |

## Privacy

The Privacy control, or the `P` key, blurs savings, Laly ops, sensitive priorities, recovery numbers, notes, the bot feed, and games pinned on this board. Public game launches stay visible. The choice is stored in `rj_cc_privacy`.

Fullscreen is the button next to Privacy. In Microsoft Edge on the Surface: install the app from the manifest (standalone display), open the portal, then use that button or Edge kiosk / assigned access.

## Newspaper

`/portal/news` reads public RSS inside the desk. Sections are Local, US, and World, with an All view. Feeds live in `lib/news-feeds.ts`. `GET /api/news` caches them in memory for 15 minutes. `?refresh=1` fetches again. A quiet feed is reported and skipped. It does not blank the paper.

Opening a story shows the RSS excerpt, then `GET /api/news/article?url=...` pulls a plain-text reader view. That route only fetches a URL already present in the current edition, and it refuses private hosts, link-local addresses, and non-HTTP ports.

Save to Reading List writes `command_center.newspaper_saved` through `GET`, `POST`, and `DELETE /api/news/saved`. The Saved tab lists those stories. Until the service role key is set, the list stays in this browser.

## Games

The catalog lives in `lib/games.ts`. Add a game by appending an object from `labGames()`:

```ts
{
  id: "short-id",
  title: "Name",
  summary: "One line.",
  status: "live",
  public: true,
  href: "https://example.com",
  launches: [{ id: "play", label: "Play", href: "https://example.com" }],
}
```

`public: false` keeps a catalog game off `/` and `/games`, and on the portal launcher only.

Laly Live ships with Play (`/play`), TV Board (`/tv`), and Host Console (`/host`). The public page lists it. The portal tile is **Games & Live Events**, with those three launch buttons plus **Add game**. Pinned games are private board state. They never show on `/` and never come back from the public APIs.

## Board storage

The board is a JSON document. In production it is the `command_center.mini_app_state` row `app_slug = command_center`, `state_key = board`. That row is written with the service role. Check-offs, notes, priorities, and pinned games go through `GET` and `POST /api/state` with the session cookie.

If Supabase is not configured, or a query fails, the desk keeps an in-memory copy and still renders the starter board from `lib/seed.ts`. Off Vercel, that fallback may also be written to `path.join(os.tmpdir(), "rjlab-data", "command-center.json")`. Vercel skips disk writes. The app never creates `data/` under the deployment directory.

`POST /api/state` actions:

- `{ "action": "toggle-priority", "id": "..." }`
- `{ "action": "add-priority", "title": "..." }`
- `{ "action": "add-note", "text": "..." }`
- `{ "action": "remove-note", "id": "..." }`
- `{ "action": "add-game", "title": "...", "href": "https://...", "note": "" }`
- `{ "action": "remove-game", "id": "..." }`
- `{ "action": "toggle-workout", "id": "..." }`

## Briefing webhook

`POST /api/briefing` is for Neo, Ops, and Ace. It does not use the session cookie.

```bash
curl -X POST http://127.0.0.1:4317/api/briefing \
  -H "Authorization: Bearer dev-only-webhook-secret-change-me" \
  -H "Content-Type: application/json" \
  -d '{
    "source": "neo",
    "headline": "Fit-check the enclosure before the shop opens.",
    "message": "Morning board updated.",
    "eventId": "neo-2026-11-27",
    "priorities": [
      { "id": "p-psu", "title": "Fit-check the bench PSU enclosure", "detail": "Panels are on the bench." }
    ]
  }'
```

- `source` is `neo`, `ops`, `ace`, or `system`.
- `notes` is `{ "id"?, "text" }`. New notes are added. An `id` that already exists updates that note. `"replace": ["notes"]` swaps the list.
- A successful push clears starter feed lines that begin with `Example.`
- The same day's row in `command_center.briefings` is merged. A partial payload keeps fields it does not send.
- `headline` is the night-clock line.
- `message` is appended to the bot feed. `eventId` skips a duplicate.
- `priorities` merge by `id`. New items are added. `"replace": ["priorities"]` swaps the whole list.
- `schedule`, `activations`, and `queue` replace that section when present.
- `savings` patches `current`, `goal`, `targetLabel`, and `note`. The summer 2027 goal starts at `$30,000` in the starter data.
- `health` patches recovery, sleep hours, sleep performance, respiratory rate, sleep stages, HRV, resting heart rate, strain (0–21), steps, and the workout list (`muscle`, `reps`, `sets`). A health payload marks the tile as synced. Until then the board shows starter numbers labeled `Sample · Ready for Apple Health / Whoop sync`.
- A successful push clears the starter-data flag. Health stays marked sample until a `health` object arrives.
- The response is `{ ok, revision, updatedAt, saved }`. `saved` is `skipped` until Supabase is configured, then `saved` or `error`. A database miss does not fail the webhook. It does not echo the board. The portal polls `/api/state` about every 15 seconds.

Activation `status` is `active`, `watch`, `hold`, `clear`, or `shipped`. `kind` is `activation`, `deadline`, or `shipment`. Queue `lane` is `workshop` or `date`.

## Command center database

`lib/supabase.ts` is server-only. `getSupabaseAdmin()` uses `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` against the `command_center` schema. The key never reaches the browser. Expose `command_center` on the Supabase Data API, or these routes stay on their local fallback.

Supabase is the production store for the board, briefings, quick captures, saved stories, workout logs, exercise metadata, Whoop tokens, Whoop days, and mini-app JSON. A database error is logged and the route returns its empty or starter default.

| Route | Auth | Table |
| --- | --- | --- |
| `GET` / `POST /api/briefing` | PIN on GET, webhook secret on POST | `briefings` |
| `GET` / `POST` / `PATCH` / `DELETE /api/captures` | PIN | `quick_captures` |
| `GET` / `POST` / `DELETE /api/news/saved` | PIN | `newspaper_saved` |
| `GET` / `POST /api/workouts` | PIN | `workout_logs`, `exercises` |
| `GET` / `PUT /api/mini-apps/[slug]` | PIN | `mini_app_state` |
| `GET /api/whoop/connect` | PIN | sets an 8-character state cookie, then redirects to Whoop |
| `GET /api/whoop/callback` | PIN | `whoop_accounts`, then `whoop_daily` |
| `GET` / `POST /api/whoop/sync` | PIN | `whoop_daily` |
| `POST /api/whoop/webhook` | `X-WHOOP-Signature` | `whoop_daily` |
| `POST /api/whoop/disconnect` | PIN | deletes `whoop_accounts` |

Whoop tokens are AES-256-GCM, keyed by a SHA-256 of `COMMAND_CENTER_SESSION_SECRET`. If `WHOOP_CLIENT_ID` is missing, Connect Whoop redirects to `/portal/health?whoop=setup` instead of erroring. If the service role key is missing, captures, the reading list, and workout checks stay in this browser and the pages still render.

Workout programs are 3-Day Full Body (Monday, Wednesday, Friday), 4-Day Upper/Lower PHUL (Monday, Tuesday, Thursday, Friday), and 30-Min Minimalist every day. Other days stay light. Volume follows the Whoop zone when a real day exists: green 67–100 keeps the sets, yellow 34–66 drops one, red 0–33 keeps a light pair. Movement text is a curated Unlicense subset of `yuhonas/free-exercise-db`.

Do not import `lib/store.ts`, `lib/supabase.ts`, or `lib/whoop.ts` from `/` or `/api/public/*`.

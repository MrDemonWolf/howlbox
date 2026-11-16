# HowlBox

Self-hosted, client-only Twitch chat overlay for OBS browser sources.
Better-T-Stack monorepo: `apps/web` (React 19 + TanStack Router on
Vite, Tailwind 4) + `packages/ui` (shadcn primitives) +
`packages/config` (tsconfig base). Bun workspaces + Turborepo + Biome.

## Hard rules

- TypeScript strict everywhere. Client-only: no backend, no OAuth, no
  secrets, no API keys. Anonymous Twitch IRC only.
- All overlay configuration rides in URL query params. Bad or missing
  values MUST fall back to defaults, never a blank overlay.
- No em dashes anywhere (code, copy, commits, docs). No emojis.
- Dependency-light. Prefer stdlib/platform/existing deps.
- Commit in small logical chunks, conventional-commit style subjects.
- README is in the MrDemonWolf house format; keep the section order.

## Commands

- `bun run dev:web` - web dev server on port 3001 (preview config in
  `.claude/launch.json`)
- `bun run dev` - all apps via turbo
- `bun run check-types` - vite build + tsc across workspaces
- `bun run check` - Biome lint + format checks
- `bun run check:fix` - apply Biome lint + format fixes
- `bun run build` - static site to `apps/web/dist`

## Architecture

- `apps/web/src/lib/twitch/chat.ts` - anonymous ChatClient wrapper.
  v8 gotchas: `connect()` returns void; event channel args have no
  `#` prefix; unset user color arrives as `""` not undefined. Each
  reconnect nudge retires the whole client generation, and every
  handler checks generation identity so a late handshake cannot leave
  an orphan socket. Visibility, online, and OBS show/activate events
  trigger nudges; OBS hide/deactivate events do not. Never add timer
  retry loops because hidden sources throttle timers.
- `apps/web/src/hooks/use-twitch-chat.ts` - message list state,
  filters (hidden/allowed logins, `!commands`), moderation delay
  buffer (bounded; deletes/timeouts/bans evict pending messages),
  dedupe by id, `active` stale-closure guard.
- `apps/web/src/lib/emotes/` - 7TV/BTTV/FFZ fetch and cache,
  media variant selection, zero-width grouping, and text tokenization.
  `lib/cache.ts` provides validated JSON fetches, caller cancellation,
  a 10-second timeout, scoped outage cooldowns, localStorage TTLs,
  stale-if-error, and quota-driven eviction. Global providers load in
  parallel with the FFZ room; the room supplies a Twitch id when
  available, with a cached ivr.fi fallback. Channel emotes override
  globals. Resolution happens at append time through stable refs so
  rows stay memoized and loaded maps never reconnect chat. Refreshes
  preserve the last nonempty in-memory map on total provider failure.
- `apps/web/src/lib/twitch/badges.ts` - badge art via api.ivr.fi
  (Helix-shaped, open CORS, includes channel subscriber art). Custom
  overrides are `badgeart` inline pairs and a public `badgegist` JSON
  map or pair list. Precedence is Twitch < gist < inline. Periodic
  `refresh` bypasses only channel and gist TTLs; global badges retain
  their six-hour TTL. Each provider failure is isolated.
- `apps/web/src/lib/twitch/pronouns.ts` - lazy per-user pronoun
  lookups through pronouns.alejo.io. The first message can miss and
  later messages hit the synchronous append-time cache. Work is capped
  at four concurrent and 500 pending lookups, with a 2,000-entry LRU
  and provider cooldown. A successful empty response is negative
  cached; transport and validation failures are not. Gated by the
  opt-in `pronouns` param.
- `apps/web/src/lib/twitch/events.ts` + the USERNOTICE listeners in
  `chat.ts` - sub/gift/raid/cheer/first-chat/announcement rows, gated by
  the `events` param. Anonymous IRC carries all of it: subs and raids
  are USERNOTICE (twurple `onSub`/`onResub`/`onSubGift`/
  `onCommunitySub`/`onPrimePaidUpgrade`/`onGiftPaidUpgrade`/`onRaid`/
  `onAnnouncement`), cheers ride `msg.isCheer`/`.bits` on a normal
  message, first-timers ride `.isFirst`/`.isReturningChatter`. Only
  follows need EventSub. An event is NOT a second stream: it is a
  `ChatMessageView` with an `event` field, so it inherits the delay
  buffer, dedupe, `max`, fade and emote resolution for free. Two row
  shapes, split by `isStandaloneEvent`: sub/raid drop the author header
  (the text is a whole sentence naming everyone), cheer/first/announce
  keep it. Event rows set `isPrivileged` so a raid alert is never held
  behind the mod delay. Cheermote art is a pure URL off
  static-cdn.jtvnw.net for the global tiers (1/100/1000/5000/10000);
  channel-custom cheer prefixes would need Helix, so they stay text.
  A mass gift MUST collapse to one row: Twitch sends one
  `submysterygift` announcing the count and then one `subgift` per
  recipient, so rendering both means 101 rows for a 100-gift bomb.
  `createGiftDeduper` swallows the per-recipient notices behind their
  batch line (keyed by gifter, counted down, time-boxed so a standalone
  later gift still renders). `events.test.ts` (`bun test`) covers the
  wording, tier bucketing and the real captured gift-bomb sequence.
- `apps/web/src/lib/twitch/avatars.ts` - lazy profile pictures via
  api.ivr.fi. Logins collect for 300ms and flush in batches of 50, with
  at most two requests active, 1,000 pending logins, a 2,000-entry LRU,
  payload validation, and an outage cooldown. `logo` URLs are reduced
  from 600x600 to 70x70. `avatars=subs` uses the subscriber tag already
  on the message, so deciding whether to fetch costs nothing.
- `apps/web/src/lib/overlay/config.ts` - dependency-free URL types,
  enums, defaults, normalizers, and OBS asset-scale selection shared by
  both entry paths. `params.ts` layers the canonical Zod schema over
  it for site-router use. `parse-search.ts` mirrors the TanStack default
  decoder and schema fallbacks without importing TanStack or Zod, so
  direct OBS startup stays small. Its parity test MUST compare against
  `defaultParseSearch`, including duplicate and JSON-shaped values.
- `apps/web/src/lib/overlay/url.ts` - `buildOverlayUrl` /
  `overlayQuery`: serialize a config into the overlay query string,
  omitting defaults. Inverse of `params.ts`, so it round-trips.
  `ConfigBuilder` uses it instead of a hand-rolled query ladder. URLs
  always emit from the canonical `SITE_URL`; the importer accepts old
  `/howlbox/overlay` links and keeps their settings on the new host.
- `apps/web/src/components/chat/` - renderer (Tailwind classes) and
  `overlay.css` (per-theme variables plus transform/opacity keyframes).
  `ChatMessageRow` is memoized. `message-list.tsx` maps each theme to a
  conservative solid surface reference for dynamic-name contrast;
  transparent mode uses an opposite-luminance outline. `hb-root.tsx`
  owns the shared wrapper, a 12px readability floor, and theme-gated
  loading of the Latin-only arcade font.
- `apps/web/src/lib/overlay/theme-meta.ts` - `THEME_SWATCH` (picker
  gradient), `THEME_LABEL` (human name), `BG_LABEL`, each keyed by the
  enum as a `Record<Theme, ...>` so a new theme fails to compile until
  it is labeled. The landing/config pickers read these; the enum value
  stays the URL contract.
- `apps/docs/content/docs/` - Fumadocs MDX source for `/docs`: quick
  start, every URL param, themes, badge art, Custom CSS, troubleshooting,
  and anonymous chat limits. The URL reference preserves `#param-<name>`
  anchors. Its frontmatter owns each page's title, description, and search
  keywords; `url-reference.mdx` is canonical for param copy, and README's
  table is the short version.
- `apps/docs/` - Next.js static Fumadocs app, built at `/docs` with
  Orama local search. `scripts/merge-docs.ts` copies its static export
  into `apps/web/dist/docs` without replacing the Vite landing page or
  configurator. `bun run dev:web` proxies the local docs server at
  `localhost:3002` through the Vite site on `localhost:3001`.
- `apps/web/src/routes/` - `/` landing, `/config` URL builder, and
  the router wrapper for `/overlay`. `bootstrap.ts` detects the overlay
  pathname before site code loads, stamps transparency synchronously,
  and imports `overlay-main.tsx`; every other route imports `main.tsx`.
  `overlay-app.tsx` holds the shared overlay runtime. The direct CSS
  entry uses `source(none)` plus explicit overlay sources so site
  utilities, Inter, TanStack Router, and Zod do not enter the OBS graph.
  Shared site chrome is `components/landing/site-chrome.tsx`. The
  landing and builder previews use the real `MessageList` and `HbRoot`
  with canned data from `components/chat/demo-messages.ts`, the same
  script `?demo` plays on the overlay itself.
- Site color: `--site-*` tokens in `index.css`, a light default plus a
  `.dark` override and a `prefers-color-scheme` fallback, all scoped to
  `html:not(.hb-overlay)`. Flat surfaces only (base / surface / elev +
  hairline), no ambient background layers. `next-themes` (already a dep
  via sonner) owns the html class and its persistence; `main.tsx`
  paints the same class synchronously so the first frame is not the
  wrong mode. Brand splits in two: `--site-brand` is the fill,
  `--site-brand-text` is brand-colored text (cerulean fails AA as text
  on white). Site type is Inter (`.hb-display` for headings); the
  overlay's `--hb-*` theme contract is untouched by any of this.

## SEO and social

- `apps/web/src/lib/seo/routes.ts` is the single source for Vite-site
  routes: `SEO_ROUTES` (path, title, description, og image, index flag), `SITE_URL`,
  `canonicalFor`, and the `WebApplication` JSON-LD. Add a route here
  when you add one to `apps/web/src/routes/`. Fumadocs pages take their
  metadata from each MDX page's frontmatter.
- `apps/web/vite-plugin-seo.ts` runs on `writeBundle` and writes one
  real `dist/<route>/index.html` per route with its own head, plus
  `404.html`, `robots.txt`, `sitemap.xml`. This exists because GitHub
  Pages otherwise answers every route but `/` from `404.html` with an
  HTTP **404 status**, which Google will not index no matter what the
  body renders. The head is swapped between the `SEO:BEGIN` /
  `SEO:END` markers in `index.html`; do not reformat those comments.
- Canonical form is WITH a trailing slash, matching the GitHub Pages
  directory redirect. Fumadocs exports `/docs/` and nested pages as
  static directories.
- `/overlay` gets `noindex, nofollow` and no canonical, and stays out
  of the sitemap. `robots.txt` cannot help: it is only read from the
  host root, so on a project subpath it is inert.
- No `aggregateRating` in the JSON-LD. Google requires a rating for the
  Software App rich result, there is no honest rating data, and
  inventing one is the self-serving-review pattern that earns a manual
  action. No `FAQPage` markup either: Google deprecated that rich
  result on 2026-05-07.
- OG images: `bun run og` renders `public/og*.png` through headless
  Chrome from `scripts/build-og.ts`. Manual on purpose, never in CI.
  Chrome rather than an SVG rasterizer because Inter ships woff2 only
  and every Node-side rasterizer wants TTF or OTF; the template embeds
  the woff2 so output does not depend on installed system fonts.
  Version the file name if art changes, since X has no cache purge.

## Copy

Landing and docs copy is written against a checklist derived from
research on what reads as LLM-written. The durable rules: no trailing
participial clauses that editorialize (`ensuring...`, `reflecting...`),
no "not X, it's Y" antithesis, no three-item list where item three is a
synonym of item one, no `seamless / effortless / leverage / robust /
powerful / comprehensive`, vary paragraph length on purpose, and state
at least one real limitation above the fold. Prefer a claim a reader
could disprove in two minutes (a number, a version, a named system)
over an adjective.

## Scoped instructions

These rules apply throughout the repository. Also follow the instructions in
`apps/web/AGENTS.md` for the website and overlay, and `apps/docs/AGENTS.md`
for the documentation app. Nested instructions add requirements for their scope.

## Deploy

GitHub Pages via `.github/workflows/deploy.yml`: bun build with
`BASE_PATH=/` for `howlbox.mrdemonwolf.dev` (vite `base` + router `basepath`
read it). The
workflow no longer copies `index.html` to `404.html`; the seo plugin
writes a noindexed `404.html` during the build, along with a real
`index.html` per route so `/overlay` and the rest resolve with a 200
instead of the SPA fallback's 404 status. Also runs anywhere static
(Coolify) by serving `apps/web/dist`.

## Verifying changes

Preview server: `web` config on port 3001. Verify overlay changes
against a busy live channel (xqc is the house test channel: fast
chat, ~970 7TV emotes, custom sub badges). The landing demo chat uses
canned messages and the real `ChatMessageRow`, no connection.

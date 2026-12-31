# HowlBox web app instructions

Read the repository root `AGENTS.md` first. These instructions apply to
`apps/web/` and its descendants.

The website and OBS overlay share rendering components, but have separate entry
points. Preserve the lightweight direct overlay bundle and the site's
`--site-*` tokens. The `/design-system/` page shows the website's actual
components, typography, spacing, and light/dark branding.

## URL params

The schema lives in `src/lib/overlay/params.ts`. Keep the full reference in
`apps/docs/content/docs/url-reference.mdx` and the root README summary in sync. Defaults:
`bg=off`, `theme=wolf`, `scroll=off`, `scrollspeed=1`, `max=50`,
`delay=0`, `fade=0`, `refresh=0`,
`avatars=off`, `media=animated`, `emotescale=1`, `events` empty,
`badgeart`/`badgegist` empty, `badges`
and `animate` on, all other flags off (`pronouns` too - opt-in, since
it is a per-user pronouns.alejo.io lookup; `avatars` for the same
reason; `demo` swaps the Twitch connection for the canned
`demo-messages.ts` script, lazy-loaded so normal sources never fetch it,
and makes `channel` optional; `buildTestOverlayUrl` appends
`&demo=true` last so deleting it restores the live link, and the stream
catches up missed rows on the same wake events chat nudges on, capped at
one column by `missedDemoRows`). Ranges: `max` 1-200, `delay` 0-300s, `fade`
0-600s, `refresh` 0 or 1-1440min (1-4 round up to 5),
`scrollspeed` 1-5 whole steps, `emotescale` 1-4
in half steps. That
last one is the only non-integer param: it snaps to the nearest half
step rather than rejecting, in BOTH `params.ts` and `parse-search.ts`,
or the parity test fails. It also feeds `assetScaleFor` alongside
`size`, since a 3x emote needs the same source art a 300% overlay does.
`channel`/`hide`/`allow` validate against
the Twitch login regex; bad logins are dropped, not errored. Custom
badge art (`badgeart`, `badgegist`) is parsed/validated in
`lib/twitch/badges.ts`. `events` is a comma list of `sub,cheer,raid,
first,announce` (plus an `all` shorthand) filtered by
`normalizeEventList`; like `hide`/`allow` it needs the string-or-array
preprocess, since the router re-serializes the validated value.

## OBS constraints (research-verified; do not violate)

- `backdrop-filter` can NEVER blur the game feed: OBS composites
  video outside the page and CSS samples page pixels only. Overlay
  glass is faked with gradient fills + hairline borders + inset
  specular highlights + cheap CSS grain. Zero blur filters on the
  overlay (CPU-raster OBS setups); fine on the landing page.
- Animate transform/opacity only. Entrance/auto-hide are pure CSS
  animations (their clocks keep running while OBS hides the source;
  JS timers get throttled).
- Dark glass fills need roughly 60%+ effective opacity for WCAG AA
  text over arbitrary gameplay. `prefers-reduced-transparency` swaps
  `--hb-surface` to `--hb-surface-solid` (the override selector must
  tie theme-block specificity: `.hb-root, .hb-root[data-theme]`).
- `hb-*` class names are a public contract for the OBS Custom CSS field.
  Never rename them. That now includes `hb-avatar`, `hb-event-line`,
  `hb-cheermote` and `hb-demo-tag` (the `?demo` marker), plus the
  `data-event="<kind>"` attribute on `hb-message` (so
  `hb-message[data-event="raid"]` can be styled on its own), and
  `data-scroll` on `hb-root` alongside `data-layout` / `data-align` /
  `data-variant`.
- OBS shows no error UI for browser sources; the overlay renders its
  own status pill (connecting / disconnected / could not join).
- Target Chromium 127 (OBS 31+). devicePixelRatio is always 1.

## Theme system

`wolf` is the base `.hb-root` block in `components/chat/overlay.css`;
every other theme is its own chunk at `components/chat/themes/<name>.css`
holding one `[data-theme="name"]` block that overrides: `--hb-font`,
`--hb-font-size`, `--hb-radius`, `--hb-text`, `--hb-surface` (full
background shorthand, can stack noise/gradients), `--hb-surface-solid`
(reduced-transparency fallback, REQUIRED), `--hb-border`,
`--hb-shadow`, `--hb-glow` (text glow in panel/bubble modes),
`--hb-shadow-off` (bg=off legibility stack, must outline all four
directions), optional `--hb-mask`, plus the avatar shape
(`--hb-avatar-size`/`--hb-avatar-radius`/`--hb-avatar-ring`) and
`--hb-event-accent` where the `.hb-root` circle-and-blue default is
wrong. The OBS entry loads exactly one chunk: `overlay-main` awaits
`themes/load.ts` `loadThemeCss(theme)` before first render. The loader
never rejects and races a 2s timeout, so a missing chunk renders on the
wolf base instead of blanking, and a late chunk still applies; no retry
loops (hidden sources throttle timers). The site imports the
`themes/index.css` aggregate (deliberately CSS `@import`, not JS, so the
chunk module ids stay out of the site JS graph and rolldown cannot
dedupe site CSS into the OBS path).

Each chunk ENDS with its own `@media (prefers-reduced-transparency:
reduce)` block covering `.hb-root[data-theme="x"]` and
`.hb-root[data-theme="x"][data-variant]`. This is load-bearing: chunks
load AFTER the base sheet, so base's own override block would lose the
specificity tie on document order. The base block stays as the safety
net for wolf and failed chunks. `themes.test.ts` enforces chunk
existence, the required vars, the override's presence and position, and
that no `[data-theme` block drifts back into `overlay.css`.

`?variant` selects a color variation of a theme:
`[data-theme="x"][data-variant="y"]` blocks inside the theme's own
chunk, listed in `THEME_VARIANTS` in `lib/overlay/config.ts` (the URL
contract; both parsers validate through the shared `normalizeVariant`,
unknown values fall back to the theme default and serialize as no
param). A variant block overrides COLOR vars only (text, surfaces,
border, shadows, glow, shadow-off, event accent, avatar ring), never
fonts/radius/mask/avatar geometry, and if it touches `--hb-surface` it
must also set `--hb-surface-solid`. `HbRoot` stamps `data-variant` only
for a real selection, so the attribute's absence IS the default state;
`data-variant` is part of the public OBS Custom CSS contract alongside
the `hb-*` class names.

`?scroll=ticker` is the fourth layout axis: `.hb-messages` becomes a
one-line horizontal lane (`position: relative`, pinned to
`--hb-ticker-height`) and every `.hb-message` is absolute at `left: 100%`,
carried across by the `hb-ticker` keyframe. Travel is
`calc(-100% - var(--hb-ticker-w))`, the lane width written once per
measurement, so it stays a Custom CSS hook. Duration and delay are the
only per-row values: `MessageList` measures `offsetWidth` in a stable
`useCallback` ref (NOT a hook in the memoized row) and writes
`node.style.animation` directly, the one place the overlay writes to a DOM
node React owns. That is safe only because the row omits `animation` from
its style prop in ticker mode, so React never clears it. The scheduling
math is `lib/overlay/ticker.ts` (`bun test`).

Two rules there are load-bearing. The clock MUST be
`document.timeline.currentTime`, not `performance.now()`: a hidden
document freezes the timeline, so the cursor freezes with the animations
instead of racing ahead and dumping a backlog the moment OBS shows the
source. Its reading is legitimately `0` while hidden, so the fallback
cannot be a truthiness check. And a lane carries roughly 0.12 messages/sec
at 1x against a channel sending 10-40, so anything that cannot start
within `TICKER_HORIZON_MS` is expired immediately rather than queued.
Parking it instead looks harmless and is not: a run lasts 10-20s while a
busy channel refills `?max` in about three, so unscheduled rows push the
in-flight ones out of the list and the lane goes permanently blank. Only
messages actually flying may hold a slot.

Ticker mode drops `data-layout` in `HbRoot` rather than unwinding
`layout=stacked` in CSS, because a `[data-scroll][data-layout]` override
would then outrank the `?group` rule. `?align` has no edge to hug on a
block container, so in ticker mode it picks the direction instead: `right`
is right to left and `left` is the same run with `animation-direction:
reverse`, which is why the direction rides the inline shorthand rather
than a CSS rule. A reduced-motion preference turns
the mode off outright in `overlay-app.tsx`; do not build a slow-ticker
variant. Emote, cheermote and badge art measures 0 before it loads, so
ticker mode reserves a square `min-width` on each: without it a
four-badge row under-measures by ~74px and collides with its neighbour.

`?layout` / `?align` / `?group` are the message-layout axis, orthogonal
to themes: the row's author header (time, avatar, badges, pronouns,
name) is wrapped in `hb-head`, `display: contents` by default so the
inline flow is untouched. `layout=stacked` promotes it to its own line
and hides `hb-sep`; `align=right` right-aligns the column; `group`
hides the header on a row whose predecessor is the same chatter
(recomputed from adjacency, so evictions regrow headers; event rows
never group). All three are pure CSS keyed off `data-layout`/
`data-align` on `hb-root` and `data-grouped` on the row, so
`ChatMessageRow` stays memoized. `hb-head` and the three data
attributes are part of the frozen OBS Custom CSS contract.

Adding a theme: chunk file + `@import` line in `themes/index.css` +
loader entry in `themes/load.ts` + the `THEMES` enum in
`lib/overlay/config.ts` + `THEME_SWATCH` and `THEME_LABEL` in
`lib/overlay/theme-meta.ts` + a conservative solid reference in
`THEME_SURFACE_REFERENCE` in `message-list.tsx` (all `Record<Theme,
...>`, so the compiler forces every entry) + the README table. Adding a
variant: CSS block in the chunk + `THEME_VARIANTS` entry + a
`VARIANT_SURFACE_REFERENCE` color in `message-list.tsx` (typed off
`THEME_VARIANTS`, compiler-forced) + README/docs.

`?emotescale` rides THREE vars, all defaulting on `.hb-root` in the same
block as the avatar vars, and the split is load-bearing:
`--hb-emote-scale` is the OBS Custom CSS hook and is never written
inline; `--hb-emote-boost` is the configured multiplier, written inline
on `.hb-root` by `HbRoot`; `--hb-emote-jumbo` is the boost in force on
one row, set inline by `chat-message.tsx` ONLY where `isEmoteOnly` holds.
`.hb-emote`/`.hb-cheermote` height multiplies the hook by the row value.
Do NOT collapse the hook and the row value into one name: an inline
row-level write beats an inherited `.hb-root` rule, so a Custom CSS
`--hb-emote-scale` would then silently skip the jumbo rows, which is the
one place it most obviously should apply. Keeping the gate in CSS rather
than a prop is what lets `ChatMessageRow` stay memoized and spares
`MessageList`/`ChatOverlay` a pass-through;
`hb-message[data-emote-only]` targets the jumbo rows on their own.

`isEmoteOnly` takes a second `hasCheermote` argument. A cheer's `CheerN`
tokens are stripped from the body, so a bits-only message reaches the row
with NO parts while still rendering tier art; without the flag it would
be the one all-art body that does not grow.

`--hb-emote-align` is the fourth: `middle` normally, `bottom` once
`emotescale` is above 1, written by `HbRoot` and obeyed only by
`hb-message[data-emote-only]`. Centring an image on the text line is
right at chat size and wrong once the art is several times the line
height, because the name ends up floating against the middle of a tall
block. Measured on a 77px emote: `middle` left the name 31px above the
emote's lower edge, `bottom` closed that to 2px. `baseline` looks the
same but adds ~5px of descender leading under every jumbo row.

The jumbo DECAYS with the art count: `emoteOnlyCount` feeds
`calc(1 + (var(--hb-emote-boost,1) - 1) / N)`, so the extra size is shared
out and a row's added width stays near `(scale - 1)` emote widths however
many were spammed. Measured against live chat before it existed: eleven
emotes at `emotescale=3` in a 370px source wrapped to four lines, 275px,
35% of the overlay. Do not "simplify" this back to a flat multiplier.
Keep it a `calc()` rather than resolving the number in JS, or the boost
stops being overridable from OBS Custom CSS. `emoteOnlyCount` returning 0
means "not emote-only", and the row only divides when it is above 0, so
the division can never be by zero.


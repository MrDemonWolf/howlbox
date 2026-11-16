# HowlBox audit and implementation plan

Date: 2026-11-16. Status: batches 1 and 2 implemented locally. Batches 3 to 5 remain pending.

## Recommended direction

Make the first usable overlay easier to reach. Keep the existing architecture,
visual identity, real preview renderer, and URL configuration contract.
Start with the configurator, then verify the remaining surfaces systematically.

## Evidence and coverage

- Clean working tree at start. Read CLAUDE.md in full.
- Reviewed builder state, fields, output, settings, landing source, theme explorer,
  overlay entry behavior, package scripts, browser-test inventory, deployment
  workflow, README introduction, roadmap, and historical UI review excerpts.
- Inspected current local production configurator at 1440x1000 and 390x844.
- No separate mockup/prototype files found in the tracked/hidden file inventory
  excluding dependencies and Git. Real demo components are the design reference.
- Unit tests: 251 passed, zero failed, 16 files.
- Biome CI: passed, 156 files. Type checks: passed through Turbo cache.
- Fresh production build: passed. Chromium E2E: 12 passed.
- These results do not constitute a complete security audit, all-theme visual
  review, production verification, or real OBS/Twitch acceptance.

## Findings

| ID | Priority | Evidence | Change |
| --- | --- | --- | --- |
| A1 | High | At 390px, introduction and import consume most of the first screen; channel begins near the bottom. Output has order-2 below all settings on mobile. | Put channel first, collapse optional import, provide an accessible preview/copy jump near the beginning. |
| A2 | Medium | config route says preview is on the left; phone layout has no left column. Output live-chat hint says channel above although desktop puts it alongside. | Use position-independent instructions and a shorter introduction. |
| A3 | Medium | output.tsx test-link clipboard failure asks users to append &demo=true themselves. Live-link failure hardcodes Ctrl+C. | Expose and select the exact failed copy target; use platform-neutral manual-copy instructions. |
| A4 | Medium | Import immediately replaces current config, including paste. Reset has Undo; import does not. | Add equivalent import Undo, preserving config and relevant preview state. |
| A5 | Medium | ROADMAP.md contains dated deployment and checkout claims stated as current. | Mark the old report historical; separate durable roadmap from dated operational evidence. Verify any replacement deployment claims live. |
| A6 | Medium | Browser suite has a narrow docs check but no equivalent full configurator mobile journey or clipboard rejection case. | Add focused tests for the revised mobile flow, copy fallback, and import Undo. |
| A7 | Review | Landing source uses generic hosted-service comparisons and absolute readability language. | Review claims for accuracy; qualify unsupported generalizations without inventing competitor evidence. |

Older accessibility findings are not automatically current: fields.tsx now uses
16px section headings and programmatic hint associations. Preserve those fixes.
Do not repeat the July review's contrast numbers without fresh measurements.

## Proposed layout

```text
Phone                          Desktop
Channel                        Channel + optional import
Optional: import existing      Settings       Preview
Preview / Copy jump            Settings       Copy URL
Look                           Settings       OBS instructions
Messages / Events
Moderation / Advanced
Preview + Copy URL
OBS instructions
```

First implement the jump and ordering changes. Only add a compact sticky mobile
preview if hands-on review shows the jump is insufficient. Avoid covering inputs,
focus rings, or the software keyboard with a fixed action bar.

## Mobbin references inspected

- [GitBook appearance editor](https://mobbin.com/screens/5a71ae06-14b8-481c-9732-2fcf32fb1437):
  grouped settings beside a large preview. Retain HowlBox's existing two-column
  desktop approach and improve settings hierarchy.
- [Gamma theme editor](https://mobbin.com/screens/3afd4cfa-77a9-481b-ab1e-5bc6e5915096):
  preview beside editing controls and an explicit completion action. Keep Copy
  overlay URL visually primary and Reset secondary.

These are pattern references, not new mockups or assets to copy. No Mobbin
collection was created and no account settings were changed.

## Sol implementation batches

### 1. First-use flow and copy

- [x] Read CLAUDE.md and git status again; preserve unrelated changes.
- [x] Update routes/config.tsx introduction and output.tsx directional wording.
- [x] In config-builder/sections.tsx put channel before collapsible import.
- [x] Add a keyboard-accessible jump to preview/output on small screens.
- [x] Preserve existing state, theme selection, URL output, and demo/live toggle.
- [x] Check 320px, 390px, 768px, and 1440px in light/dark modes and 200% zoom.

Files: apps/web/src/routes/config.tsx; components/landing/config-builder.tsx;
components/landing/config-builder/{sections,output}.tsx; apps/web/e2e/site.e2e.ts.
Paths under components are relative to apps/web/src.

Done: channel is encountered before optional import, preview is reachable without
traversing all settings, no horizontal page overflow, logical keyboard order,
focus is visible after navigation, all settings still round-trip.

### 2. Safe recovery

- [x] Reuse output's selection fallback for the exact live or demo URL.
- [x] Avoid manual URL editing after clipboard rejection.
- [x] Give import the same Undo pattern already used by reset.
- [x] Test denied clipboard with and without a channel, import/paste Undo,
  invalid import, and reset Undo after importing nondefault settings.

Files: config-builder.tsx, config-builder/output.tsx, site.e2e.ts.
No parser/schema/default changes required. Preserve legacy import support.

### 3. Complete visual and accessibility inventory

- [ ] Render home, configurator, every docs page, privacy, terms, and missing route.
- [ ] Capture every theme and variant with text/panel/bubble, long names, emote-only
  messages, events, and stacked/ticker layouts. Use deterministic fixtures.
- [ ] Check focus, selected states, control boundaries, text contrast, reduced
  motion/transparency, zoom, and screen-reader hints using rendered evidence.
- [ ] Compare any proposed change to the existing real previews and design tokens.
- [ ] Fix only reproduced issues; record route, viewport, screenshot, and cause.

Likely files: index.css, site-chrome.tsx, theme-wall.tsx, theme-explorer.tsx,
config-builder/fields.tsx, apps/docs/app/global.css, overlay theme chunks.
Do not change every theme merely for consistency: their visual differences are
intentional. Public hb-* classes and data attributes must remain stable.

### 4. Runtime, privacy, performance, and documentation

- [ ] Trace chat generation cleanup, moderation of delayed rows, map refresh,
  provider outage handling, cancellation, storage failure, and queue bounds.
- [ ] Review external URL validation and rendering sinks; document concrete
  exposure before proposing security changes. No authentication/backend needed.
- [ ] Run existing bench:overlay and record fixture, environment, row count,
  static/animated media, and stack/ticker baseline before optimizing.
- [ ] Verify demo/live startup and OBS hide/show, network loss/recovery, delayed
  moderation, busy chat, and 50/200-row configurations in actual OBS.
- [ ] Check parameter docs against config.ts, params.ts, parse-search.ts and url.ts.
- [ ] Mark old audit/roadmap snapshots historical. Correct CLAUDE.md's claim that
  check auto-fixes: package.json uses check:fix for mutation.
- [ ] Review landing claims and external-provider/privacy copy.

Add a focused regression test only for new behavior or a reproduced bug. Keep
existing parser parity, theme contract, and URL round-trip tests intact.

### 5. Final acceptance

- [ ] Run BASE_PATH=/ bun run ci after implementation.
- [ ] Review the diff for accidental dependencies, URL changes, and CSS-hook drift.
- [ ] Provide screenshots, automated results, unresolved findings, and OBS evidence
  separately. Cached checks are labeled as cached.
- [ ] Stop before deployment unless separately authorized.

## Batch 1 and 2 verification

- `BASE_PATH=/ bun run ci` passed: Biome, fresh web type check/build,
  251 unit tests, and 18 Chromium browser tests. Unchanged UI/docs checks
  and the docs build used Turbo cache.
- Checked light/dark layouts at 320, 390, 768, and 1440px with no page-width
  overflow. Also checked Chromium at 200% browser zoom from 1440px.
- Browser regressions cover keyboard jumps, desktop link visibility, exact
  live/demo clipboard fallbacks, stale fallback removal, typed/pasted import
  Undo, invalid import, and reset Undo with nondefault settings and live mode.
- Changes are local. Real OBS, live Twitch, and deployment were not checked.

## Additional requested UI work

- Kept Inter and raised inputs to 16px, field labels and hints to 14px,
  and settings headings to 18px. Settings groups now have 24px gaps.
- Added a theme-aware howling-wolf-in-a-box SVG, matching header/docs marks,
  favicons, Apple icon, and versioned social cards.
- Added `/design-system/` with real brand, typography, token, spacing, and
  control examples. Linked it from the footer and docs navigation.
- Final `BASE_PATH=/ bun run ci` passed: 251 unit tests and 19 Chromium tests,
  lint, type checks, and production builds. Web/docs checks and builds were fresh;
  the unchanged UI package type check used cache.
- Checked configurator and design-system layouts at 320, 390, 768, and 1440px
  in light/dark mode: no horizontal page overflow and all inputs measured 16px.
- Publication cleanup uses the local scripts in the canonical dotfiles rule.
  The installed service-only shortcut is stale; WolfWave is unchanged.

## Copy-ready Sol handoff

Read CLAUDE.md and docs/plans/2026-11-16-audit-plan.md. Batches 1 and 2 are
implemented locally and verified. The next planned work is batch 3, when requested.
Preserve the URL schema, legacy imports, public hb-* hooks, anonymous client-only
architecture, theme loading, and existing accessibility behavior. Fix only
reproduced issues and add focused regressions. Do not deploy without authorization.

## Remaining audit limits

Full route/theme visual coverage, deep runtime/security trace, dependency advisory
review, uncached UI/docs type execution, real OBS tests, live deployment checks,
and external mockups not present in this checkout remain unfinished. This is a
verified initial audit plus a complete work plan, not a claim of exhaustive review.

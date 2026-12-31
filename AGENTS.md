# HowlBox

HowlBox displays anonymous Twitch chat in an OBS Browser source. It is a
static site with a React and Vite web app and a Next.js Fumadocs export.

## Start here

- Run `git status --short --branch`. Preserve unrelated changes.
- Read `apps/web/AGENTS.md` for site and overlay work or `apps/docs/AGENTS.md`
  for documentation. Read both when changing settings.
- Use strict TypeScript, Bun workspaces and existing components. Keep changes
  focused. Use conventional commit subjects when committing.
- Keep temporary audits and review reports out of the repo. Move open work
  to ROADMAP.md with a way to verify it. Keep reproducible benchmarks in
  docs/performance/. Check references before deleting files.

## Protect existing OBS sources

- Use anonymous Twitch IRC only. No backend, OAuth, secrets or API keys.
  Keep avatars and pronouns opt-in. Document which providers receive logins.
- Keep all settings in the URL. Invalid values fall back to defaults.
  Preserve old /howlbox/overlay imports and emit canonical URLs.
- In apps/web/src/lib/overlay, keep config.ts, params.ts, parse-search.ts
  and url.ts in sync. Test round trips and compare the direct parser with
  defaultParseSearch for duplicates and JSON-shaped inputs.
- Keep site CSS, the router and Zod out of the direct overlay entry.
  Load only the selected theme. Preserve public hb-* hooks, the 12px
  readability floor, contrast and reduced motion.
- Retire stale chat clients before reconnecting. Reconnect on visibility,
  network recovery and OBS show or activate events. Avoid timer retries.
  Bound queues and evict moderated messages before delayed display.
- Keep events in the chat queue. A batch of gift subs produces one row.
  Media refreshes must preserve chat and cached art on provider failure.
  Keep badge priority from highest to lowest as inline, gist, Twitch.

## Site and docs

- Use the existing site tokens and flat surfaces. Keep overlay styles separate.
- Register Vite routes in apps/web/src/lib/seo/routes.ts. Preserve the SEO
  markers in index.html, trailing slashes and static route files. Keep
  /overlay out of the sitemap with no canonical and noindex, nofollow.
  Do not invent ratings or add FAQ markup. Run `bun run og` manually for
  new social art and version changed image filenames.
- Update apps/docs/content/docs/url-reference.mdx first for settings.
  Keep its param anchors and legacy links. Update the README summary and
  builder together. Keep the MrDemonWolf README section order.
- Lead with the task and name a real limitation early. Use working examples,
  exact defaults and control labels. Cut slogans, filler, absolute promises
  and repeated setup steps. No em dashes or emojis.

## Verify

- `bun run dev:web` serves the site on 3001 and proxies docs on 3002.
- `bun run check` reads files. `bun run check:fix` writes changes.
  Run focused Bun tests for changed behavior.
- Run `BASE_PATH=/ bun run ci` for lint, type checks, unit tests, the merged
  static build and Playwright. Set E2E_PORT if 4173 is busy.
- For overlay changes, check a busy live channel such as xqc and OBS hide/show.
  Demo messages prove layout only. Report live, local and CI evidence separately.
- GitHub Pages publishes apps/web/dist from main. Pushing to main triggers
  deployment. Get owner approval before publishing.

# HowlBox documentation app instructions

Read the repository root `AGENTS.md` first. These instructions apply to
`apps/docs/` and its descendants.

- Keep the Next.js static export and Fumadocs local search. Do not add a backend
  or external search service.
- MDX content lives in `content/docs/`. Frontmatter owns page titles,
  descriptions, and search keywords. Keep `meta.json` navigation in sync.
- `url-reference.mdx` is the canonical parameter reference. Preserve existing
  `#param-*` anchors and legacy hash redirects.
- Keep documentation examples aligned with the web app's URL schema and defaults;
  consult `../web/AGENTS.md` when changing overlay parameters or themes.
- Respect `DOCS_PATH`, `SITE_BASE`, and `SITE_URL` from `lib/site.ts`.
  Pages, assets, search, canonical URLs, and links must work under `BASE_PATH`.
- Use the existing Inter font, semantic Fumadocs color tokens, and theme-aware
  logo. Verify light/dark mode and narrow layouts when changing presentation.
- The root build merges this export into `apps/web/dist/docs`. Do not overwrite
  the Vite landing page or configurator while changing the merge process.
- Run the root type checks and build for app changes. Use the existing browser
  suite for docs navigation, search, static metadata, and base-path regressions.

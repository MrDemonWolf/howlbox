# Editing the HowlBox docs

Edit [the MDX pages](../apps/docs/content/docs/) and follow the
[docs guide](../apps/docs/AGENTS.md). The [root README](../README.md#development)
covers setup.

1. Update the page description and search keywords when the topic changes.
   Add new pages to `meta.json`.
2. For a setting, compare the [URL reference](../apps/docs/content/docs/url-reference.mdx)
   with the [parser and serializer](../apps/web/src/lib/overlay/).
   Keep existing anchors and check the README table.
3. Run `bun run dev:web`. Open [local docs](http://localhost:3001/docs/),
   search for the setting and try its example in the configurator.
4. Run `BASE_PATH=/ bun run ci`. Check the merged export in `apps/web/dist/docs`.
   The merge must leave the landing page, builder and overlay intact.

For performance work, follow the [overlay benchmark](performance/overlay-benchmark.md).

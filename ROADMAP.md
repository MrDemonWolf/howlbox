# HowlBox roadmap

## Next session in OBS

- [ ] **Test one source.** Open the [demo](https://howlbox.mrdemonwolf.dev/overlay/?demo=true) in a 480 x 800 Browser source. Paste the live channel URL into that same source. Check that the sample label disappears and a new chat message appears once.
- [ ] **Test recovery.** Hide and show the source. Interrupt the connection in a test session and restore it. Check for duplicate messages and verify that a deleted message never appears with a moderation delay.
- [ ] **Review the scene.** Check the owner badge, long names and emote-only rows over bright and dark gameplay. Try text, panel and bubble backgrounds. Compare a column with a ticker.

## Automated on every pull request

- [x] Switch from demo to simulated Twitch IRC and verify reconnection, deduplication and delayed moderation.
- [x] Find and copy the fade example at 320 and 390 pixels in light and dark modes.
- [x] Check every URL setting against its documented default, example and legacy anchor.
- [x] Check the font floor, reduced motion and solid background contrast across all themes and variants.
- [x] Block each media provider with storage unavailable. Check that messages continue and optional lookups stay off.
- [x] Check 50 and 200 message limits, fade behavior and the 350 KiB direct overlay JavaScript budget.

## Before changing performance or accessibility

- [ ] Check keyboard navigation at 200% zoom and listen to the builder with a screen reader.
- [ ] Run the [six benchmarks](docs/performance/overlay-benchmark.md) on the same machine before and after a proposed change. Check the result in OBS before claiming a speedup.

The required GitHub Actions check is `verify`. Keep the branch current with main.
Only the Pages workflow publishes the verified build from main.

# HowlBox - Twitch chat overlay for OBS

Show Twitch chat in OBS without signing in. HowlBox saves your settings in a
browser source URL. It reads new messages only. It cannot send messages,
moderate chat or show follower alerts.

[Build your overlay](https://howlbox.mrdemonwolf.dev/config/) |
[Read the docs](https://howlbox.mrdemonwolf.dev/docs/) |
[Roadmap](ROADMAP.md)

## Features

- **31 themes** with transparent text, a panel or individual message bubbles.
  OBS loads the CSS for the selected theme.
- **Chat column or ticker** for different scene layouts. The ticker samples
  recent messages when chat moves faster than the strip can display them.
- **Emotes** from Twitch, 7TV, BTTV and FrankerFaceZ. Enlarge
  emote-only messages or replace Twitch badge art with your own images.
- **Moderation delay** gives moderators time to remove messages before
  viewers see them. Hide bots, commands or specific accounts.
- **Optional events** show subs, cheers, raids, first chats and announcements.
  A batch of gift subs takes one row.
- **Optional profile details** send chatter logins to api.ivr.fi for avatars
  or pronouns.alejo.io for pronouns. Both options default to off.

## Getting Started

1. Open the [configurator](https://howlbox.mrdemonwolf.dev/config/) and enter your Twitch channel.
2. Choose a theme and copy the live URL.
3. In OBS, select **Sources > + > Browser**. Paste the URL and start with 480 x 800 pixels.
4. Send a message in Twitch chat to check the source. Leave **Shutdown source when not visible** and **Refresh browser when scene becomes active** off.

If chat is quiet, use the [sample feed](https://howlbox.mrdemonwolf.dev/overlay/?demo=true) to position the source. Switch back to the live URL before streaming.

## Usage

Replace `mrdemonwolf` with your channel login. This example hides known bots and fades messages after 30 seconds.

```text
https://howlbox.mrdemonwolf.dev/overlay/?channel=mrdemonwolf&theme=wolf&bg=bubble&hidebots=true&fade=30
```

See the [URL reference](https://howlbox.mrdemonwolf.dev/docs/url-reference/) for examples and accepted values.

| Parameter      | Values                                   | Description                                             |
| -------------- | ---------------------------------------- | ------------------------------------------------------- |
| `channel`      | Twitch login name                        | Channel to join (required)                              |
| `demo`         | flag                                     | Sample chat instead of a Twitch connection, for placing and styling the source; `channel` becomes optional |
| `theme`        | 31 values, listed in full at [Themes](https://howlbox.mrdemonwolf.dev/docs/themes/) | Color theme preset (default `wolf`) |
| `variant`      | theme-specific (e.g. `theme=terminal&variant=amber`) | Color variation of the chosen theme; unknown values fall back to the theme default |
| `layout`       | `inline`, `stacked` | Name inline with the message, or on its own line above it |
| `align`        | `left`, `right` | Which edge messages hug; under `scroll=ticker`, which way the lane travels |
| `group`        | `true`, `false` | Consecutive messages from one chatter share a single header |
| `scroll`       | `off`, `ticker` | Stacked column, or one horizontal lane sliding right to left |
| `scrollspeed`  | `1` to `5`, whole steps (default `1`) | Ticker lane speed; ignored unless `scroll=ticker` |
| `bg`           | `off`, `panel`, `bubble`                 | Display mode (default `off`). `panel` draws its backdrop only while there are messages |
| `size`         | percent, `50` to `300` (default `100`)   | Scales theme text, with a 12px rendered floor           |
| `emotescale`   | `1` to `4`, half steps (default `1`)     | Grows emotes on messages that are nothing but emotes    |
| `max`          | `1` to `200` (default `50`)              | Max messages kept on screen                             |
| `hidebots`     | flag                                     | Hide known chat bots (Nightbot, etc.)                   |
| `hide`         | comma-separated logins                   | Always hide these users                                 |
| `allow`        | comma-separated logins                   | Featured mode: only show these users                    |
| `hidecommands` | flag                                     | Hide messages starting with `!`                         |
| `delay`        | seconds, `0` to `300` (default `0`)      | Hold non-mod messages so deletions land before display  |
| `badges`       | `false` to disable (default on)          | Badge icons before names                                |
| `pronouns`     | flag                                     | Pronoun badge before names (via pronouns.alejo.io)      |
| `avatars`      | `off`, `all`, `subs` (default `off`)     | Profile pictures before names (via api.ivr.fi). `subs` only looks up subscribers and founders |
| `events`       | comma-separated `sub`, `cheer`, `raid`, `first`, `announce`, or `all` | Show sub, gift, cheer, raid, first-message and announcement rows (default none) |
| `timestamps`   | flag                                     | HH:MM before each message                               |
| `animate`      | `false` to disable (default on)          | Slide/fade entrance animation                           |
| `media`        | `animated`, `static` (default `animated`) | Static art avoids continuous decode and repaint         |
| `fade`         | seconds, `0` to `600` (default `0`)      | Auto-hide each message N seconds after it appears       |
| `badgeart`     | comma-separated `set=url` or `set/version=url` pairs | Custom badge art overriding the Twitch defaults |
| `badgegist`    | public gist id or URL                    | Custom badge art hosted in a gist (same pairs, one per line, or a JSON map) |
| `refresh`      | minutes, `0` or `1` to `1440` (default `0`) | Re-fetch channel art every N minutes; `1`-`4` round up to `5`; globals retain their TTL |

Invalid settings fall back to their defaults. For live chat, supply a channel login.

Inline `badgeart` overrides `badgegist`, which overrides Twitch art. A set name
without a version applies to every version. Your browser requests the HTTPS
images directly from the hosts you choose. See [custom badges](https://howlbox.mrdemonwolf.dev/docs/custom-badges/)
for examples.

## Tech Stack

| Layer                 | Technology                                      |
| --------------------- | ----------------------------------------------- |
| Site and configurator | React 19 + TanStack Router (Vite)               |
| Docs                  | Next.js static export + Fumadocs MDX + Orama    |
| Language              | TypeScript (strict)                             |
| Chat                  | @twurple/chat (anonymous IRC)                    |
| Emotes                | 7TV, BTTV, FrankerFaceZ public APIs             |
| Badges                | api.ivr.fi (Twitch badge art)                   |
| Pronouns              | pronouns.alejo.io (opt-in)                      |
| Avatars               | api.ivr.fi (batched, opt-in)                    |
| Cheermotes            | static-cdn.jtvnw.net (global tiers)             |
| Styling               | Tailwind CSS 4 + CSS variables                  |
| UI                    | shadcn/ui primitives (packages/ui)              |
| Monorepo              | Turborepo + Bun workspaces                      |
| Linting               | Biome                                           |
| Deploy                | GitHub Pages (static)                           |

## Development

### Prerequisites

- [Bun](https://bun.sh) 1.3.14
- OBS Studio 31 or newer (for overlay testing)

### Setup

1. Install dependencies:

   ```bash
   bun install --frozen-lockfile
   bunx playwright install chromium --only-shell
   ```

2. Run the web dev server:

   ```bash
   bun run dev:web
   ```

Open [the local site](http://localhost:3001/) or see the [docs contributor guide](docs/readme.md).

### Development Scripts

- `bun run dev`: Start all apps in development mode
- `bun run dev:web`: Start the site on port 3001 and Fumadocs on 3002, proxied under `/docs`
- `bun run build`: Build and merge the static site and docs into `apps/web/dist`
- `bun run check-types`: Check TypeScript types across the monorepo
- `bun test`: Run unit tests
- `bun run test:e2e`: Run Playwright browser tests after building. If port 4173 is busy, use `E2E_PORT=4297 bun run test:e2e`
- `bun run check:ci`: Run Biome checks without applying fixes
- `bun run ci`: Run format and lint checks, type checks, unit tests,
  build, and E2E tests

### Pull request checks

GitHub requires the `verify` check on an up-to-date branch. Run
`BASE_PATH=/ bun run ci` locally. The web type check depends on the Vite
build so Turbo can reuse the same output for browser tests and Pages.

The browser tests run against the merged static export. They use a local
Twitch fixture for repeatable chat traffic. See the [roadmap](ROADMAP.md)
for the remaining OBS checks. Run the CI workflow manually to include
[performance measurements](docs/performance/overlay-benchmark.md).

### Code Quality

- TypeScript strict mode across every workspace
- Biome for linting and formatting
- Turborepo task caching for fast builds
- `hb-*` class names on overlay elements are a public contract for OBS
  Custom CSS overrides; keep them stable

### Deployment

#### GitHub Pages (default)

Pushes to `main` trigger [the Pages workflow](.github/workflows/deploy.yml).
It runs the checks and verifies the custom domain before publishing.
For another host, review the site constants in `apps/web/src/lib/seo/routes.ts`
and the docs settings in `apps/docs/next.config.mjs`. Use the same base path for both apps.

#### Coolify or any static host

`bun run build` produces a fully static site in `apps/web/dist`. Serve
that folder as-is. For a different host or subpath, update the SEO URL
constants as described above and set `SITE_BASE` and `BASE_PATH` to the
same path. No server runtime is required.

### Test URLs

Once deployed, these are ready to paste into an OBS browser source
(swap the channel for testing against a busier chat):

```text
https://howlbox.mrdemonwolf.dev/overlay?channel=mrdemonwolf&theme=wolf&bg=off&hidebots=true
https://howlbox.mrdemonwolf.dev/overlay?channel=mrdemonwolf&theme=glass&bg=bubble&fade=30
https://howlbox.mrdemonwolf.dev/overlay?channel=xqc&theme=terminal&bg=panel&timestamps=true
```

Suggested source size: 480 x 800 at the default font scale.

## Project Structure

```text
howlbox/
├── apps/
│   ├── docs/                 # Fumadocs MDX, static search, and static export
│   └── web/
│       └── src/
│           ├── components/
│           │   ├── chat/      # Overlay renderer + theme CSS variables
│           │   └── landing/   # Landing demo + /config URL builder
│           ├── hooks/         # Chat connection, emote/badge loading
│           ├── lib/
│           │   ├── emotes/    # 7TV/BTTV/FFZ fetch, cache, resolution
│           │   ├── overlay/   # URL param schema + builder
│           │   └── twitch/    # Anonymous chat client, badges, colors
│           └── routes/        # / landing, /config builder, /overlay
├── packages/
│   ├── config/                # Shared tsconfig base
│   └── ui/                    # Shared shadcn/ui components and styles
├── docs/
│   └── readme.md              # Contributor guide to the live docs and checks
├── scripts/
│   └── merge-docs.ts           # Adds the docs export under apps/web/dist/docs
├── .github/workflows/         # CI deploy to GitHub Pages
├── biome.json                 # Lint and format config
└── turbo.json                 # Turborepo pipeline
```

## License

[MIT License](LICENSE)

![GitHub license](https://img.shields.io/github/license/mrdemonwolf/howlbox.svg?style=for-the-badge&logo=github)

## Contact

Have questions or feedback?

- Discord: [Join my server](https://mrdwolf.net/discord)

## Footer

Made with love by [MrDemonWolf, Inc.](https://www.mrdemonwolf.com)

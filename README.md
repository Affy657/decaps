<div align="center">

<img src="docs/images/banner.webp" alt="Décaps', with three screens of the app: a collection of beers, a beer that was just scanned, and a profile" width="100%">

# Décaps'

**A mobile web app to collect beers with your friends.**<br>
Scan the barcode, rate the beer, fill your albums, and see who found the most.

[![CI](https://github.com/Affy657/decaps/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/Affy657/decaps/actions/workflows/ci.yml)
[![Quality gate](https://sonarcloud.io/api/project_badges/measure?project=Affy657_decaps&metric=alert_status)](https://sonarcloud.io/dashboard?id=Affy657_decaps)
[![Version](https://img.shields.io/github/v/release/Affy657/decaps?label=version&color=ffb300)](https://github.com/Affy657/decaps/releases)

[Open the app](https://decaps.web.app) | [Run it on your computer](#getting-started) | [How it is built](#how-it-is-built) | [Documentation](docs/README.md) | [Changelog](CHANGELOG.md)

</div>

> [!NOTE]
> Décaps' is in private beta: signing up needs an invitation link. To try it without one, [run it on your computer](#getting-started). One command starts everything, with invented beers and no outside service to set up.

## What it does

<table>
  <tr>
    <td align="center" width="25%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/new-beer-dark.webp"><img src="docs/images/new-beer-light.webp" alt="A new beer, with the stars to rate it and the experience that it gives"></picture><br><b>Scan</b><br>Point the camera at a barcode, or type it</td>
    <td align="center" width="25%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/collection-dark.webp"><img src="docs/images/collection-light.webp" alt="A collection of 19 beers in a grid, with their ratings"></picture><br><b>Collect</b><br>Every beer, and every format that it comes in</td>
    <td align="center" width="25%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/beer-dark.webp"><img src="docs/images/beer-light.webp" alt="The page of a beer, with its formats, its rating and its taste"></picture><br><b>Rate</b><br>Stars, a heart, and five tastes</td>
    <td align="center" width="25%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/albums-dark.webp"><img src="docs/images/albums-light.webp" alt="Albums of beers to complete, on shelves"></picture><br><b>Complete</b><br>Albums by brand, by place or by theme</td>
  </tr>
  <tr>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/friends-dark.webp"><img src="docs/images/friends-light.webp" alt="The new beers of the friends, by day"></picture><br><b>Follow</b><br>Raise a glass to what your friends find</td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/leaderboard-dark.webp"><img src="docs/images/leaderboard-light.webp" alt="The leaderboard of the friends"></picture><br><b>Compare</b><br>Eight leaderboards, for friends or the world</td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/map-dark.webp"><img src="docs/images/map-light.webp" alt="A map of the breweries found"></picture><br><b>Explore</b><br>The breweries on a map, found or still to find</td>
    <td align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/images/profile-dark.webp"><img src="docs/images/profile-light.webp" alt="A profile, with its level, its collections and its tools"></picture><br><b>Level up</b><br>Experience for variety, never for quantity</td>
  </tr>
</table>

The beers of these screens are invented.

Décaps' also works in French and in English, in light and in dark. It installs on the home screen, sends notifications, and still shows the collection when the bar has no network.

**It never encourages anyone to drink more.** Scanning the same beer again earns nothing, there is no daily streak and no drinking challenge, and the app is for adults. It also carries facts about alcohol from official sources, and an estimate of the blood alcohol level that [stays on the phone and never clears anyone to drive](docs/adr/0041-blood-alcohol-estimate.md).

## How it is built

```mermaid
---
config:
  layout: dagre
---
flowchart TB
  phone["Phone<br>React PWA"] --> hosting["Firebase Hosting"]
  hosting -- "/api" --> api["API<br>ASP.NET Core<br>on Cloud Run"]
  phone -. errors .-> sentry["Sentry"]
  api -. errors .-> sentry
  api --> database[("Postgres<br>on Neon")]
  api --> photos["Photos<br>Cloud Storage"]
  api --> emails["Emails<br>Resend"]
  emails ~~~ space["<br>"]
  style space fill:none,stroke:none
```

| Part | Technologies |
|---|---|
| Front | React 19, TypeScript, Vite, TanStack Query, CSS Modules, Workbox, ZXing in WebAssembly |
| API | .NET 10, ASP.NET Core, Entity Framework Core, hexagonal architecture |
| Data | Postgres 18, Cloud Storage |
| Hosting | Google Cloud Run, Firebase Hosting, Neon, all of Google Cloud described in Terraform |
| Tests | Vitest, Playwright on Chromium and WebKit, xUnit, Testcontainers |
| Delivery | GitHub Actions, SonarCloud, Dependabot, Sentry |

A few choices worth a look:

- **One contract.** The API generates its OpenAPI document, and the TypeScript types come from it. A change that breaks the front does not compile. [Decision 0005](docs/adr/0005-generated-openapi-contract.md)
- **Every permission is tested.** A table says who can call each route. A test replays each cell against the real API, and a route missing from the table fails the CI. [Access matrix](docs/access-matrix.md)
- **Made for a bad network.** A scan sent twice counts once, and the phone keeps a copy of the collection to open it offline. [Decision 0050](docs/adr/0050-a-copy-of-the-collection-on-the-phone.md)
- **Nothing to repair.** Experience, levels and leaderboards are computed when they are read, so changing the scale never leaves a wrong total behind. [Decision 0012](docs/adr/0012-computed-counters.md)
- **Little personal data.** An account keeps a keyed hash of the email address, never the address itself. Photos lose their location before they leave the phone. [Sign-in](docs/ARCHITECTURE.md#8-sign-in)
- **Backups that are proven.** Twice a day, the backup is restored in a throwaway database, and only then kept. [Hosting](infra/README.md#save-and-restore-the-database)
- **Accessibility and sizes are checks, not wishes.** The CI measures the contrast of the texts, and opens the screens on small phones to look for cut words.

Each lasting decision has a short record with its context and the alternatives ruled out: [read them all](docs/adr/README.md).

## Getting started

You need Node 24 or later, pnpm 10, the .NET 10 SDK, and Docker running.

```bash
git clone https://github.com/Affy657/decaps.git
cd decaps
pnpm dev
```

That one command installs the packages, starts Postgres, loads the invented beers, then starts the API and the app. No variable, secret or cloud account is needed.

| Address | What you find there |
|---|---|
| <http://localhost:5183/?invitation=development-invitation> | The app, with the invitation that lets you sign up |
| <http://localhost:5183/design> | Every component of the design system |
| <http://localhost:5080/openapi/v1.json> | The contract of the API |
| <http://localhost:15183> | The dashboard, with the logs and the requests down to their SQL. Open it with the link displayed at startup |

**To sign in**, ask for a code with any email address. No email leaves your computer: the code is in the logs of the API, on the dashboard.

The [local development guide](docs/LOCAL-DEVELOPMENT.md) covers the rest: opening the app on a real phone, running several copies, starting again from an empty database.

## Tests

```bash
pnpm run verify:quick   # the fast checks, also run before every push
pnpm run verify web     # one group: rules, web, api, browser, journeys, design, security or infrastructure
pnpm run verify:local   # everything that the CI runs
```

The floor is 95% of the lines and 90% of the branches, on the front as on each API project. The complete journeys run on the final build, the real API and a real Postgres.

## Find your way

| Path | Content |
|---|---|
| [`apps/web`](apps/web) | The front: one folder per feature, and what they share |
| [`apps/api`](apps/api) | The API: `Domain`, `Application`, `Infrastructure` and `Api` |
| [`contracts`](contracts) | The generated OpenAPI contract |
| [`catalogue`](catalogue) | The invented beers |
| [`e2e`](e2e) | The browser tests |
| [`infra`](infra) | The hosting, in Terraform, and the backups |
| [`docs`](docs/README.md) | The product, the architecture, the design and the decisions |

## Who makes it

Décaps' is a personal project of [Adrien Morand](https://github.com/Affy657), who decides the product, the design and the rules, and tries the versions on a real phone. The code is written with [Claude Code](https://claude.com/claude-code), under the rules of [AGENTS.md](AGENTS.md): a failing test first, a review of each pull request, and a CI that nobody bypasses.

Found a bug, or have an idea? See [CONTRIBUTING.md](CONTRIBUTING.md). For a security flaw, see [SECURITY.md](SECURITY.md).

## License

The code is public so that anyone can read it. It has no open source license: all rights reserved. To reuse a part of it, [ask first](https://github.com/Affy657/decaps/issues/new/choose).

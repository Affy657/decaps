# AGENTS.md

Décaps' is a PWA for friends: scan the barcode of a beer, add it to your collection, rate it, and compare with the people you follow. The front is React and Vite, the API is ASP.NET Core on Postgres.

**This file is the single source of the repository rules.** `CLAUDE.md` only imports it. The details of each area are in `.claude/rules`, see [Rules by area](#rules-by-area).

## Language

- **Everything in the repository is in English**: code, file names, tests, commits, pull requests, documentation, changelog.
- **The only French is the text the app displays**, and it lives in `apps/web/src/shared/i18n`.
- Conversations with Adrien are in French.
- **Typography**, in both languages: no em dash, no en dash used as punctuation, no middle dot, no arrow standing for a word.

## Code

- **No comments.** Names carry the intent. Only functional directives are allowed (`@ts-expect-error`, `oxlint-disable-*`).
- One word per concept, taken from the [vocabulary](docs/VOCABULARY.md). No abbreviations.
- An impossible state cannot be built: a business value goes through its type (`Gtin`, `Rating`), never a bare `string` or `int`.
- A rule is written once. Code that only looks alike stays separate until the third time.
- Delete what is no longer used. No option added just in case.
- A function has a complexity of 10 at most.

## Workflow

- **Work in TDD, always.** Write one test and see it fail for the right reason, write the least code that makes it pass, then clean up while it stays green. For a bug, the first test reproduces it.
- What a test cannot judge, such as a look, an animation or a real camera, is checked in the app and named in the pull request. It is never a reason to skip the test of the logic behind it.
- **A screen is drawn before it is coded.** A change of a screen starts with two or three versions, and Adrien chooses one. The `dev-feature` skill says how, and when to skip it.
- **A change of the front is checked on several sizes of phone**, from the smallest to the largest, because a member can have any of them. The `verify` skill gives the sizes and the command. The pull request names the ones looked at.
- **A state that is hard to reach by hand comes with its test case**, in the same pull request: an error, a limit, a sanction, an empty screen, what another member does. It opens from the blue flask, which the site online does not have, see [web.md](.claude/rules/web.md#test-cases).
- **One subject, one branch, one pull request.** A large piece is cut into slices that each work on their own.
- **A pull request targets `next`**, until the beta opens, see [0037](docs/adr/0037-gather-on-next.md). GitHub runs no check on it: Claude reviews it, plays on its own machine the checks that the change can break, then merges it, with the `finish-pr` skill. It never asks Adrien whether to merge, even when a member sees the change: Adrien sees the screens afterwards.
- Merging deploys nothing.
- **Commits** follow Conventional Commits, `type(scope): subject`, in the imperative. The body says why.
- **Every commit is signed**, and GitHub shows it as `Verified`. The CI refuses it otherwise. Merge a pull request with `Squash and merge`, which GitHub signs, except the one of a version. `Rebase and merge` does not sign.
- **The CI is the gate**: it runs on `next`, then on the pull request of a version, the only one that goes to `master`. Nothing is released until it is green. Never bypass the `pre-push` hook.
- **A threshold is never lowered** to let a change through. An exception to a rule is declared in the configuration of the tool, with its reason in the commit.
- **A visible change adds its own file** in [changes](changes/README.md), with its line of the changelog, without jargon, and the news that the members read in French and English. Never write in `CHANGELOG.md` or `news.json` by hand: `pnpm run release` fills them, so that two pull requests do not conflict.
- **A decision that lasts** gets a record in `docs/adr`. A document changes in the same pull request as the code it describes.
- **Releasing** needs no yes until the beta opens, see [0043](docs/adr/0043-versions-without-asking-until-the-beta.md), then waits for Adrien's yes, asked for each version, see [0035](docs/adr/0035-adrien-approves-each-version.md). The way is the same: `pnpm run release`, from the last commit of `next`, a pull request `chore(release): X.Y.Z` to `master`, merged by a **merge commit** once green, then the `Release` workflow. Nobody stops merging in the meantime, see [0036](docs/adr/0036-release-from-a-frozen-commit.md). It saves the database, publishes, deploys and checks the site. Tell Adrien what went online. Never create a tag by hand.

## Where things live

| Path | Content |
|---|---|
| `apps/web` | The front: `app`, `features`, `shared` |
| `apps/api` | The API: `Domain`, `Application`, `Infrastructure`, `Api`, `Seed` for the catalog, and `AppHost` for the local environment |
| `changes` | What waits for the next version, one file for each change |
| `contracts` | The OpenAPI contract, generated by the API build |
| `catalogue` | Invented beers, for development and tests |
| `e2e` | Browser tests, on Chromium and WebKit, with a fake API. `e2e/journeys` uses the real one |
| `infra` | Hosting: Terraform and its [README](infra/README.md) |
| `scripts` | Checks and release commands |

## Commands

`pnpm dev` starts the whole app, see the [local development guide](docs/LOCAL-DEVELOPMENT.md). Docker is required.

| Command | Use |
|---|---|
| `pnpm run verify:quick` | Fast checks, also run by the `pre-push` hook |
| `pnpm run verify <group>` | One group of the CI: `rules`, `web`, `api`, `browser`, `journeys`, `design`, `security` or `infrastructure` |
| `pnpm run verify:local` | All eight groups |

While working, run the groups that the change touches. After a failure, run again only what failed. The CI runs them all, and `green` is only said of a run seen green.

## Rules by area

Claude loads each file when it opens a matching file. **Another tool, or a change that creates the first file of an area, reads it by hand.**

| File | Read it before touching |
|---|---|
| [web.md](.claude/rules/web.md) | the front and its tests |
| [design.md](.claude/rules/design.md) | styles, components, screens |
| [interface-text.md](.claude/rules/interface-text.md) | any text the app displays |
| [api.md](.claude/rules/api.md) | the API, the database, the contract |
| [catalog.md](.claude/rules/catalog.md) | beers, codes, photos, the seed |
| [quality-gates.md](.claude/rules/quality-gates.md) | scripts, CI, Terraform, tool configuration, dependencies |

Procedures are in `.claude/skills`: `dev-feature` to carry a feature from brief to merge, `verify` to try the app for real, `finish-pr` to review and merge, `photo-batch` to prepare catalog photos.

## Keeping these files right

- A rule is written once, in the most precise place, in the present tense, with its reason.
- What a check already refuses with a clear message does not need a rule.
- A trap that cost a round trip goes to [pitfalls.md](.claude/skills/finish-pr/references/pitfalls.md). It leaves when a local check catches it.
- This file stays under 150 lines.

## Documents

The [index](docs/README.md) lists them all. The [README](README.md) is the page that visitors and recruiters read: a change that makes it wrong corrects it, and its screenshots in `docs/images` show the app in English, with invented beers only.

- **[Development plan](docs/DEVELOPMENT-PLAN.md)**: where the project stands and what comes next.
- [Product plan](docs/PLAN.md), [backlog](docs/BACKLOG.md).
- [Architecture](docs/ARCHITECTURE.md) and [decisions](docs/adr/README.md).
- [Art direction](docs/ART-DIRECTION.md), [design system](docs/design-system.md) and [vocabulary](docs/VOCABULARY.md).

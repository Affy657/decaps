---
paths:
  - 'scripts/**'
  - '.github/**'
  - 'package.json'
  - 'pnpm-workspace.yaml'
  - 'knip.json'
  - 'apps/api/coverage.xml'
  - '.jscpd.json'
  - '.oxlintrc.json'
  - '.oxlintrc.sonar.json'
  - 'eslint.config.mjs'
  - '.sonarcloud.properties'
  - 'compose.browser.yaml'
  - 'compose.security.yaml'
  - 'compose.infrastructure.yaml'
  - 'compose.backup.yaml'
  - 'infra/**'
---

# Quality gates

The CI plays eight groups in parallel. Their steps are in `scripts/verify-groups.mjs`:

| Group | Checks |
|---|---|
| `rules` | script tests with coverage thresholds, architecture, formatting, typed lint, Sonar rules, types, dead code (Knip), duplication (jscpd), formatting of the API, build and tests of the tools |
| `web` | tests with coverage thresholds, build |
| `api` | build with analyzers, contract, architecture tests, tests on a real Postgres with coverage thresholds |
| `browser` | Chromium and WebKit, in development and on the final build, contrast of the texts |
| `journeys` | the complete journeys on the whole app: the final build, the real API, a real Postgres. Then the API of the last published version on the same database |
| `design` | reference screenshots of `/design` |
| `security` | forgotten secrets, vulnerable packages, Docker image of the API |
| `infrastructure` | formatting, validity and tests of Terraform, dangerous settings, a backup restored for real |

- The CI cuts `browser`, its longest group, in ten parts. `e2e/parts.ts` deals the tests out one by one, so that each part gets the same share of the slow files: the slowest part alone decides how long a version waits. Too long again, `part` in `ci.yml` takes one more number. A run stays under the 20 machines of the account. The `Browser tests` job gathers the parts, because GitHub requires a check by its name before a merge.
- Until the beta opens, the CI does not run on a pull request that targets `next`. It runs on `next` itself, one run at a time, so that what enters during a run is tested together by the next one, see [0037](../../docs/adr/0037-gather-on-next.md).
- On `master`, the CI skips the groups when a pull request already tested the same files, see [0033](../../docs/adr/0033-merge-in-parallel.md). A new job of `ci.yml` takes the same condition as the others.
- `pnpm run check:workflows` checks the workflows. The CI runs it with `security`.
- A new check joins a group, so that it runs the same way on a computer and in the CI. The `quick` group stays under a minute.
- **Coverage: at least 95% of lines and 90% of branches**, on the front, on the rules in `scripts` and on each API project. A front file also has its own floor of 80%, and an API project that no test loads fails the check. The floors are in `apps/web/vite.config.ts`, `package.json` and `scripts/check-api-coverage.mjs`.
- A coverage threshold only goes up. Raise it when the measure passes it for good.
- **A browser test that passes only on its second try stays green, and shows as a `Flaky test` warning** on the run of the CI, with its trace. Its cause is looked for right away: it is either a race in the test or a real fault that a member can meet.
- **Fix the cause, not the gate.** Never lower a threshold, skip a test or widen an ignore list to turn a check green.
- A rule in `scripts` is a pure function in a `*-rules.mjs` file, with its `node --test` next to it.
- In a workflow, each action is pinned to the exact commit of its version, with the version in a comment.
- The Playwright version is written in `package.json`, in the image of `ci.yml` and in `compose.browser.yaml`. They change together, `ci-browsers.test.mjs` checks it. The reference screenshots are taken again in the same pull request. Dependabot proposes it apart from the other updates, in two pull requests that cannot pass alone.
- A dependency needs a reason in its commit. Look first at what the browser, .NET or an installed package already does.
- **The base images of the API name an exact version**, so that a new one never arrives unseen. Dependabot proposes the next one each week, and the `security` group scans the result. No digest beside the version: SonarCloud refuses both together, and Dependabot cannot follow a digest alone.
- **No npm package younger than seven days**, by `minimumReleaseAge` in `pnpm-workspace.yaml`. Dependabot waits as long, and one younger package in `pnpm-lock.yaml` makes all its npm updates fail. `package-age.test.mjs` compares the two delays. `exclude-newer` gives the same delay to the Python packages of `tools/cut-out`. A security fix that cannot wait goes under `minimumReleaseAgeExclude`, and leaves it once it is old enough.
- No secret in the repository, in a log or in an environment variable of an online session.

## Sonar

Sonar findings are fixed before the push, not after the CI has found them:

- **Web app, `scripts`, `e2e` and the scripts of the skills**: `pnpm run check:sonar` runs the SonarJS rules with types, and `pnpm run lint` the rules that Sonar borrows from other tools, listed in `.oxlintrc.sonar.json`. Both are in the `rules` group and the `pre-push` hook. `scripts/callback-rules.mjs` adds the one that no installed tool has: a function of several parameters given as it is to `map` or `filter` (S7727), which turns SonarCloud red.
- **API**: `SonarAnalyzer.CSharp` runs in `dotnet build apps/api/Decaps.slnx -c Release`, where a warning is an error. The hook does not run it, so run it before pushing a change to the API. `dotnet build tools/VisionTest -c Release` does the same for the C# under `tools`.
- **Only SonarCloud sees** Dockerfiles, CSS, HTML, YAML, Python, and an ARIA role used in place of a tag (S6819).
- After the push, read the `SonarCloud Code Analysis` check, and its findings with `gh api repos/Affy657/decaps/check-runs/<id>/annotations`. An online session cannot reach sonarcloud.io.
- Only `docs/mockups` is left out of the analysis, in `.sonarcloud.properties`.
- A finding is fixed in the code. It is never closed in the SonarCloud interface, and a red SonarCloud blocks the merge like any other check.
- One line carries `NOSONAR`, with Adrien's agreement: the right of the deployment to publish the web app, in `infra/terraform/access.tf`. Firebase Hosting supports no custom role, so there is no narrower one. Another exception needs its own agreement.
- Renaming or moving an old file makes SonarCloud count its old findings as new.

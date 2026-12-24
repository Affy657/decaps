---
paths:
  - 'scripts/**'
  - '.github/**'
  - 'package.json'
  - 'pnpm-workspace.yaml'
  - 'knip.json'
  - '.jscpd.json'
  - '.oxlintrc.json'
  - 'eslint.config.mjs'
  - 'compose.security.yaml'
---

# Quality gates

The CI plays five groups in parallel. Their steps are in `scripts/verify-groups.mjs`:

| Group | Checks |
|---|---|
| `rules` | script tests, architecture, formatting, typed lint, Sonar rules, types, dead code (Knip), duplication (jscpd) |
| `web` | tests with coverage thresholds, build |
| `api` | formatting, build with analyzers, contract, architecture tests, tests on a real Postgres |
| `browser` | Chromium and WebKit, in development and on the final build |
| `security` | forgotten secrets, vulnerable packages, Docker image of the API |

- `pnpm run check:workflows` checks the workflows. The CI runs it with `security`.
- A new check joins a group, so that it runs the same way on a computer and in the CI. The `quick` group stays under a minute.
- A coverage threshold only goes up. Raise it when the measure passes it for good.
- **Fix the cause, not the gate.** Never lower a threshold, skip a test or widen an ignore list to turn a check green.
- A rule in `scripts` is a pure function in a `*-rules.mjs` file, with its `node --test` next to it.
- In a workflow, each action is pinned to the exact commit of its version, with the version in a comment.
- The Playwright version is written in `package.json` and in the image of `ci.yml`. They change together, `ci-browsers.test.mjs` checks it.
- A dependency needs a reason in its commit. Look first at what the browser, .NET or an installed package already does.
- No secret in the repository, in a log or in an environment variable of an online session.

## Sonar

Sonar findings are fixed before the push, not after the CI has found them:

- `pnpm run check:sonar` runs the SonarJS rules on the web app, `scripts` and `e2e`. It is part of the `rules` group and of the `pre-push` hook.
- `SonarAnalyzer.CSharp` runs in the build of the API, where a warning is an error.
- **Only SonarCloud sees** Dockerfiles, CSS, HTML, YAML, Python, and the C# under `tools`. After a change there, read its report on the pull request.
- A finding is fixed in the code. It is never closed in the SonarCloud interface, and a red SonarCloud blocks the merge like any other check.
- Renaming or moving an old file makes SonarCloud count its old findings as new.

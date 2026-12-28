# 0016 A full CI, and deployment by button

- Status: Accepted
- Date: 2026-12-24

## Context

A single verification exists today, in one block of 4 to 5 minutes. Movie Picker shows where that leads: a dozen workflows, including a deployment of more than 1,000 lines. We reuse its lessons, not its volume.

## Decision

**On every push and every pull request**, in parallel:

| Group | Checks |
|---|---|
| Rules | architecture, formatting, lint, types, dead code, duplication |
| Web tests | components and logic, with a coverage floor |
| API tests | domain, use cases, routes on a real Postgres, access matrix, with a coverage floor for each project |
| Contract | types up to date, and nothing removed compared with the online version |
| Browser | Chromium and WebKit, accessibility, `/design` screenshots, app weight |
| Security | forgotten secrets, vulnerable packages, Docker image, workflows |
| Infrastructure | formatting, validity and dangerous settings of Terraform |

**Regularly**

| When | What |
|---|---|
| Every night | Database backup, then a trial restore |
| Every week | Mutation tests, scan of what is online, drift between Terraform and reality |
| Every month | Grouped Dependabot updates, never a version less than 7 days old |

**By button**: deploy a version, go back to a version, apply Terraform.

- **The same commands** on the workstation and in CI.
- **Before a push, only the quick checks**, in less than a minute. The CI runs everything, and a deployment requires it to be green.
- **Target: less than 5 minutes** per push. [0032](0032-merge-in-parallel.md) says what runs in parallel, and when `master` reuses the run of a pull request.
- **Every action is pinned** to an exact hash, and GitHub connects to Google Cloud without a key.

## Alternatives ruled out

- **Keeping the whole verification in the hook**: it already takes 4 to 5 minutes in CI and will grow, and we would end up wanting to bypass it.
- **Deploying on every push**: you want to choose the moment.
- **Copying all of Movie Picker**: image signing, package inventory, OpenSSF Scorecard, ZAP scan, permanent staging. Useful on a large public project, too heavy here. Each piece can be added later.

## Consequences

- The current rule "`verify:local` passes before every push" changes: it becomes "the CI is the gate".
- The repository is public since 2026-12-24, so the minutes are free. As long as it was private: 2,000 free minutes per month, and no CodeQL. SonarQube Cloud is free on a public repository.
- The checks arrive in stage 1, the deployment in stage 3.

# 0018 A number for every version, from the start

- Status: Accepted
- Date: 2026-12-24

## Context

Adrien wants to follow what changes, keep a history and roll back easily. Today, nothing is numbered.

## Decision

**Every delivery carries a `MAJOR.MINOR.PATCH` number.**

| Number | When |
|---|---|
| `0.1.0` | The current foundation, right away |
| `0.2.0`, `0.3.0`... | Every novelty |
| `0.2.1` | A fix |
| `1.0.0` | The day the beta opens to your friends |

**For each version**

- a single commit of `master`, whose CI is green;
- a **Git tag** and a **GitHub release**;
- an entry in `CHANGELOG.md`, without jargon, and in English like the rest of the repository;
- a Docker image and a build of the front end, kept with this number.

**A single number for the front end and the API.** It is in the `/health` response and in every reported error.

**Deploying means choosing a number. Rolling back too**: same button, previous number, without rebuilding anything.

**Members read the news of each version in the app**, from the settings, next to its number. They are written for them, in French and English. A version that changes nothing for them, such as one of the admin alone, goes online without news. The changelog stays the full record, in English. Since [0033](0033-merge-in-parallel.md), each change waits in its own file of `changes`.

`pnpm run release` computes the number, and gathers the changes into the changelog and the news. `pnpm run release:publish` creates the tag and the release, only if the CI is green. Since [0023](0023-release-when-ready.md), the `Release` workflow does it.

## Alternatives ruled out

- **A number based on the date**: it does not say whether it is a novelty or a fix.
- **A changelog generated from the commits**: it would be technical. One line written by hand is enough.
- **One number for the front end and one for the API**: two histories to cross-check.
- **Numbering only in production**: we would lose the history of the first stages.

## Consequences

- **The database does not roll back.** A migration adds first, and only removes in a later version. The previous version therefore always works. The CI proves it: the API of the last published version runs on the database that the complete journeys left.
- The front end rolls back before the API, so that it never calls a route that no longer exists.
- The API of version N serves the front end of version N-1, which stays installed on phones for a while.
- The Movie Picker script serves as a model, in a shorter form.

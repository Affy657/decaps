# 0035 Adrien says yes to each version before it goes online

- Status: Accepted, its question set aside during the beta by [0091](0091-versions-without-asking-during-the-beta.md)
- Date: 2026-12-28

## Context

[0023](0023-release-when-ready.md) let Claude put every version online without asking, until Adrien said otherwise. On 2026-12-28, Adrien was asked again, and chose to approve version 0.17.1 only, then to be asked for the next one.

## Decision

**Claude asks Adrien before each version goes online, and one yes is worth one version.**

- **The question comes early**, as soon as the content of the version is known, so that the answer is there when the checks are green.
- **Only the `Release` workflow waits.** Merging the changes, preparing the version and merging its pull request go ahead, since none of them deploys anything.
- **The delivery does not change.** `Release`, started by hand, does all of it:
  1. it finds the version prepared on `master`, refuses it if its CI is not green, and shows what the version brings;
  2. it starts to save the database, with the `Backup` workflow;
  3. it publishes the tag and the release;
  4. it deploys, with the `Deploy` workflow, which builds during the backup, waits for its success before it touches the database, and ends with the check of the site.
- **Claude says afterwards what went online.**

## Alternatives ruled out

- **Every version without asking**: offered again to Adrien, who did not choose it.
- **An approval on GitHub**: it served for 0.7.0 and 0.8.0, and asked Adrien to open GitHub for each version.

## Consequences

- A version that is ready waits when Adrien is away.
- Going back is `Deploy` with the previous number.
- `pnpm run release:publish` still works on a computer, if GitHub Actions is down, with the same yes.
- A failed step is run again from the failed job, without a new yes: it is the same version.
- The version leaves from the commit that Adrien said yes to, even if `master` has moved since, see [0036](0036-release-from-a-frozen-commit.md).

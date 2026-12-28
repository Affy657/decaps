# 0023 A version goes online as soon as it is ready

- Status: Replaced by [0035](0035-adrien-approves-each-version.md)
- Date: 2026-12-25

## Context

[0021](0021-release-from-github.md) made GitHub ask Adrien for an approval before each version. A version that was ready waited until Adrien asked for it, then opened GitHub.

## Decision

**Claude puts a version online as soon as it is ready, without asking.** Adrien chose it on 2026-12-25, for every version until they say otherwise. The `Release` workflow, started by hand, does the whole delivery:

1. it finds the version ready on `master`, refuses a tip that is not a release or whose CI is not green, and shows what the version brings;
2. it starts to save the database, with the `Backup` workflow;
3. it publishes the tag and the release;
4. it deploys, with the `Deploy` workflow, which builds during the backup, waits for its success before it touches the database, and ends with the check of the site.

- **Ready** means that the changes are merged, each under the rules of its pull request, and that none is half done on `master`.
- **Claude says afterwards what went online.**
- **What protects the members is automatic**: a green CI, the backup before, the check of the site after, and the way back to the previous version.
- **The `production` environment stays**, for `master` only.
- **The other workflows stay separate.** Google Cloud gives each of them its own rights, from the name of its file, so `Release` starts them instead of holding their rights.

## Alternatives ruled out

- **An approval on GitHub for each version**: it served for 0.7.0 and 0.8.0, and every version waited for it.
- **A request from Adrien for each version**: ruled out by Adrien, to have nothing left to do.
- **Deploying on each push to `master`**: a version has a number and a changelog, and gathers several changes.
- **A token of Adrien's account in the online sessions**: it would give them far more than a release.

## Consequences

- Adrien may discover a screen once it is online. Going back is `Deploy` with the previous number.
- `pnpm run release:publish` still works on a computer, if GitHub Actions is down.
- A failed step is run again from the failed job: a version already published is not published twice, even if `master` has moved since.
- If someone merges between the start and the publication, the tip of `master` is no longer the release: the workflow stops, and the version is prepared again.

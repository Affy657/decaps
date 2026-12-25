# 0021 A release from GitHub, approved from a phone

- Status: Replaced by [0023](0023-release-when-ready.md)
- Date: 2026-12-25

## Context

Publishing a version needed Adrien's computer: the online sessions of Claude cannot create a GitHub release. The backup before a deployment was a step to remember, and nothing tied it to the deployment.

## Decision

**The `Release` workflow does the whole delivery**, started by hand:

1. it finds the version ready on `master`, refuses a tip that is not a release or whose CI is not green, and shows what the version brings;
2. it waits for Adrien's approval, on the `production` environment;
3. it saves the database, with the `Backup` workflow;
4. it publishes the tag and the release;
5. it deploys, with the `Deploy` workflow, which ends with the check of the site.

- **One approval for each version.** GitHub asks for it on the web and in its mobile app. The workflow refuses to run if the environment asks nobody.
- **The approval is Adrien's own.** Claude starts the workflow and never approves it.
- **The approval protects against a mistake, not against someone who can write in the repository**: `Deploy` alone still works without it, so that going back stays quick.
- **The other workflows stay separate.** Google Cloud gives each of them its own rights, from the name of its file, so `Release` starts them instead of holding their rights.

## Alternatives ruled out

- **Deploying on each push to `master`**: Adrien wants to choose the moment.
- **An approval on `Deploy` too**: two taps for a version. `Deploy` alone remains the way back to an older version, which was already approved.
- **A token of Adrien's account in the online sessions**: it would give them far more than a release.

## Consequences

- `pnpm run release:publish` still works on a computer, if GitHub Actions is down.
- A failed step is run again from the failed job: a version already published is not published twice, even if `master` has moved since.
- If someone merges between the start and the approval, the tip of `master` is no longer the release: the workflow stops, and the version is prepared again.

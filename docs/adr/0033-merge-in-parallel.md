# 0033 Pull requests merge without waiting for each other

- Status: Accepted
- Date: 2026-12-28

## Context

Version 0.16.0 took two and a half hours to go online. Its eleven pull requests were ready, and went in one after the other: each wrote its lines at the same place of `CHANGELOG.md` and `news.json`, so each merge put the others in conflict and sent them back to about ten minutes of checks. The version then took 26 more minutes, because its content was tested twice, on its pull request and on `master`, and because the backup was over before the build began.

## Decision

**What is independent runs at the same time. No check is removed.**

1. **One file for each change**, in [`changes`](../../changes/README.md). `pnpm run release` gathers them into the changelog and the news, then deletes them.
2. **A green pull request merges as it is**, even if `master` has moved since. It takes `master` again only for a conflict, or for a change that it depends on. The CI of `master` tests them together, and nothing is released until it is green.
3. **`master` does not test again a content that its pull request tested.** The CI looks for a green run whose files are exactly the same, on a branch that already had the last `master`. It then only checks the signature of the commit. In any doubt, it plays everything.
4. **The CI of `master` only follows its last commit**: a new merge stops the run of the one before.
5. **The browser tests run in parts that take the same time**, each with the same share of every file, and the formatting of the API runs with the other rules.
6. **The image is built while the database is saved.** The deployment waits for the end of the backup before it touches the database, and stops if the backup failed.

## Alternatives ruled out

- **The merge queue of GitHub**: it exists only for the repositories of an organization.
- **Gathering several features in one branch**: a single run of checks, but a review that nobody can read, and one fault holds back everything.
- **Skipping checks on the pull request of a version**: its content is the one that goes online.
- **An entry of the changelog written from the commits**: ruled out by [0018](0018-numbered-versions.md).

## Consequences

- Two green pull requests can turn `master` red together, for example on the share of duplicated code. Fixing it comes before anything else, and the version waits.
- When several merges follow each other, a red `master` does not say which one is at fault.
- A version can be published and not yet online if its backup fails. Running the failed job again saves the database and deploys it.
- A change merged while a version is being prepared is not in it. Since [0036](0036-release-from-a-frozen-commit.md), it waits for the next one and stops nothing.
- The changes of a version come out in the order of their file names. Whoever prepares the version puts the most important first.

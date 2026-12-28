# 0036 A version leaves from a frozen commit, while the others merge

- Status: Accepted
- Date: 2026-12-28

## Context

`Release` only accepted a version at the tip of `master`, and a version took everything that `master` held when its pull request was merged. For version 0.17.1, a dozen pieces of work had to stop merging for about 30 minutes, or their changes would have gone online with it, without a line in the changelog and without Adrien's yes.

## Decision

**A version is one commit, `chore(release): X.Y.Z`. What is tested, approved and put online is that commit, and `master` keeps moving.**

1. **`pnpm run release` freezes the content**: its commit sits on what was merged at that moment, on `master` or, until the beta opens, on [`next`](0037-gather-on-next.md). What merges later goes to the next version.
2. **The CI tests that commit alone.** For any other pull request, GitHub tests it merged with the last `master`. For a version, recognized by its title, every job takes the commit itself.
3. **Its pull request enters by a merge commit.** A squash would write a new commit that holds what `master` received since. With a merge commit, the tested commit itself is on `master`, so the tag, the way back and `Deploy` do not change.
4. **`Release` looks for that commit in the history of `master`**, not at its tip. It refuses it if its own CI is not green, or if it holds a change without its line.

## Alternatives ruled out

- **Stopping the merges during a release**: everybody waits for one version.
- **A release branch that lives next to `master`**: fixes to carry in both directions, for an application with a single version online.
- **A version that takes the last `master` when it is published**: shorter to write, but nobody has tested or approved that exact content.

## Consequences

- A version can go online while `master` is red, since its own commit is green.
- A fix found while a version is tested goes to `master`, then the version is prepared again. It takes with it what was merged since.
- A version cannot leave out a change already merged before it. What must wait stays in its pull request.
- The history of `master` holds one merge commit for each version.
- If `master` moved, its CI plays everything after the merge of a version, since that content is new.

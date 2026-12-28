# 0037 Until the beta opens, the changes gather on `next` and are tested together

- Status: Accepted
- Date: 2026-12-28

## Context

GitHub gives 20 machines at a time to the account, and the CI of one pull request takes 13 of them, for 34 minutes of machine in all. On 2026-12-28, a dozen pull requests were ready together: they waited about 20 minutes in line, and version 0.17.1 waited with them. Adrien proposed to test only the branch of the version, and keeps the free plan of GitHub.

## Decision

**A pull request enters `next` without a check on GitHub. The CI tests `next`, then the version. This holds until the beta opens, and is looked at again then.**

1. **Every pull request targets `next`.** It merges once reviewed, with the checks that it can break played on the machine of its author, and with the `pre-push` hook.
2. **The CI runs on `next`, one run at a time.** What enters during a run waits, and the following run tests it all together. The groups make themselves, and a red run has few suspects. When documents alone changed since the last green run, only the rules and the search of secrets are played.
3. **Whoever prepares the versions watches `next`.** They read a red run and give it to the author of the change.
4. **Only a version goes to `master`**, as in [0036](0036-release-from-a-frozen-commit.md). It leaves from the last commit of `next`, unless that one is known to be red, and does not wait for its run: the pull request of the version plays every check on the same content, and GitHub refuses it otherwise.
5. **Versions are small and frequent.** One is prepared as soon as `next` holds a finished change that a member can try, without waiting for the work still going on.

## Alternatives ruled out

- **Everything on one branch, tested once at the end**: the cheapest, but a red run then has a dozen suspects.
- **Groups of three or four put together by hand**: somebody has to form them and hold the others back.
- **A paid plan of GitHub, with 40 machines**: offered to Adrien, who prefers to stay on the free one.
- **A version that waits for a green `next`**: chosen first, but the same content was then tested twice in a row, about 5 minutes more for each version.

## Consequences

- The pull request of a version can show a fault before `next` does. The fix goes to `next`, and the version is prepared again.
- A fault can enter `next` and be found some minutes later, by somebody else. It never reaches `master` nor the members.
- A branch started from a red `next` carries its fault.
- SonarCloud may only speak on the pull request of the version. The `pre-push` hook plays its rules before.
- Going back takes one pull request: the CI on every pull request again, and `master` as their target.

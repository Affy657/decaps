---
name: finish-pr
description: Review your own pull request, fix what the review finds, follow the CI and merge into master. Use when the code of a branch is written, before calling a pull request ready, or when asked to review, finish or merge one.
argument-hint: '[pull request number]'
---

# Finish a pull request

The author of the code is the worst placed to see its faults. So the review is a separate pass, on the whole diff, as if someone else had written it.

## 1. Review

1. Read the traps in [references/pitfalls.md](references/pitfalls.md).
2. Run the `engineering:code-review` skill on `git diff origin/master...HEAD`. If the session does not have it, use the built-in `/code-review`.
3. Compare the diff with the brief: each acceptance criterion has a test, and nothing is there that was not asked. For each test, ask which fault in the code would make it fail. If none would, rewrite it.
4. Run `/security-review` too when the change touches sign-in, access rights, a new or anonymous route, a public link, a file upload or an external service.

When the conversation is already long, or the diff exceeds 1,500 lines, give the review to a subagent. Give it the branch, the diff command and the files to read, never what you expect it to find.

## 2. Fix

1. Check each finding in the code before acting on it.
2. A bug gets a test that reproduces it, then the fix.
3. A finding judged wrong is dismissed with its reason, in the pull request.
4. **Code changed after the review is reviewed again**, on the new part only.

## 3. Check

1. Run `pnpm run verify <group>` for the groups touched. For the web app, `scripts` and `e2e`, `rules` includes the Sonar rules. For the API, `api` does.
2. If the change shows in the app or in an API response, run the `verify` skill and compare with the mockup.
3. Push, then follow the CI to the end, SonarCloud included. Fix the cause of a failure, never the gate.

The description of the pull request says what changes, why, what the review found, how it was checked, and what was not.

## 4. Merge

| The pull request | Who decides |
|---|---|
| Changes nothing that a member sees | Claude merges |
| Changes a screen, a text or a behavior of the app | Adrien, on screenshots of the result in light and dark. Their approval is worth the merge |
| Deploys, costs money, deletes data, changes who can access something, or makes the repository public | Adrien, on that exact step |

Before merging, check again: every check is green on its last commit, no review thread is open, GitHub sees no conflict.

A green branch merges even if `master` has moved since, see [0033](../../../docs/adr/0033-merge-in-parallel.md). Take `master` again only for a conflict, or when it brought something that the change depends on: a migration, a route, a shared component. Several ready pull requests merge one right after the other.

1. Merge with **squash**, and nothing else: GitHub signs that commit, and the CI refuses an unsigned one. Name the reviewed commit, so that a late push is not merged unseen:

   ```bash
   gh api -X PUT repos/Affy657/decaps/pulls/<number>/merge -f merge_method=squash -f sha=<reviewed commit>
   ```

2. Follow the CI of `master`, on its last commit only: a new merge stops the run of the one before. If it turns red, fixing it comes before anything else.
3. Start the next branch from the new `master`. Never reuse a merged branch.

## 5. The pull request of a version

A version is one commit, and it goes online exactly as its pull request tested it, whatever `master` receives in the meantime, see [0036](../../../docs/adr/0036-release-from-a-frozen-commit.md).

1. From the last `master`, run `pnpm run release` and commit the result as `chore(release): X.Y.Z`. That commit is the version: nothing else goes in its branch. A fix goes to `master` first, then the version is prepared again.
2. Open the pull request with the same title. The CI reads it at that moment to test the version alone, without what `master` received since.
3. Merge it with a **merge commit**, never with squash, so that the tested commit itself enters `master`:

   ```bash
   gh api -X PUT repos/Affy657/decaps/pulls/<number>/merge -f merge_method=merge -f sha=<release commit> -f commit_title='chore(release): merge X.Y.Z (#<number>)'
   ```

4. Start `Release`, with the yes of Adrien for that version. It does not wait for the CI of `master`.

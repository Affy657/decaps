---
name: finish-pr
description: Review your own pull request, fix what the review finds, check it and merge it into next. Use when the code of a branch is written, before calling a pull request ready, or when asked to review, finish or merge one.
argument-hint: '[pull request number]'
---

# Finish a pull request

The author of the code is the worst placed to see its faults. So the review is a separate pass, on the whole diff, as if someone else had written it.

## 1. Review

1. Read the traps in [references/pitfalls.md](references/pitfalls.md).
2. Run the `engineering:code-review` skill on `git diff origin/next...HEAD`. If the session does not have it, use the built-in `/code-review`.
3. Compare the diff with the brief: each acceptance criterion has a test, and nothing is there that was not asked. For each test, ask which fault in the code would make it fail. If none would, rewrite it.
4. Run `/security-review` too when the change touches sign-in, access rights, a new or anonymous route, a public link, a file upload or an external service.

When the conversation is already long, or the diff exceeds 1,500 lines, give the review to a subagent. Give it the branch, the diff command and the files to read, never what you expect it to find.

## 2. Fix

1. Check each finding in the code before acting on it.
2. A bug gets a test that reproduces it, then the fix.
3. A finding judged wrong is dismissed with its reason, in the pull request.
4. **Code changed after the review is reviewed again**, on the new part only.

## 3. Check

GitHub runs no check on a pull request that targets `next`, see [0037](../../../docs/adr/0037-gather-on-next.md). What is not played here is found once it is mixed with the work of others.

1. Run what the change can break, and see it green:

   | The change touches | Run |
   |---|---|
   | the front | `pnpm run verify web`, `pnpm exec playwright test e2e/build.spec.ts` for the weight of the first load, and the tests in `e2e` of the screens touched |
   | a screen, its address, or a text that a test looks for | `pnpm run test:screens`, with the last `next` in the branch: it opens every screen in two minutes. Two versions started again from zero on 2026-12-29 because a test still looked for the old link or the old address |
   | a shared component or a style | also `pnpm run verify design` and `e2e/contrast.spec.ts` |
   | the API, the database or the contract | `pnpm run verify api`, and `pnpm run verify journeys` |
   | `scripts`, a workflow or the configuration of a tool | `pnpm run verify rules`, and `pnpm run check:workflows` |
   | Terraform or the backups | `pnpm run verify infrastructure` |
   | a dependency or the image of the API | `pnpm run verify security` |

2. If the change shows in the app or in an API response, run the `verify` skill. Compare the screen with the version that Adrien chose, when there was a choice to make.
3. Push. The `pre-push` hook plays the fast checks, Sonar rules included. Fix the cause of a failure, never the gate.

The description of the pull request says what changes, why, what the review found, which checks were played, and what was not.

## 4. Merge

| The pull request | Who decides |
|---|---|
| Changes the app, screens and texts included | Claude merges, without asking. Adrien asked for it on 2026-12-29, and sees the screens afterwards |
| Changes a screen without the choice that the mockup step of [dev-feature](../dev-feature/SKILL.md) asks for | Adrien chooses the version first, then Claude merges |
| Deploys, costs money, deletes data, changes who can access something, or makes the repository public | Adrien, on that exact step |

Before merging, check again: the checks were green on the last commit, no review thread is open, GitHub sees no conflict.

A pull request merges even if `next` has moved since. Take `next` again only for a conflict, or when it brought something that the change depends on: a migration, a route, a shared component.

1. Merge with **squash**, and nothing else: GitHub signs that commit, and the CI refuses an unsigned one. Name the reviewed commit, so that a late push is not merged unseen:

   ```bash
   gh api -X PUT repos/Affy657/decaps/pulls/<number>/merge -f merge_method=squash -f sha=<reviewed commit>
   ```

2. Follow the CI of `next` until a run holds the change. If it turns red, whoever prepares the versions reads the failure and gives it to the author of the change, who fixes it before anything else. The others keep merging.
3. Start the next branch from the new `next`. Never reuse a merged branch.

## 5. The pull request of a version

Versions are small and frequent: one is prepared as soon as `next` holds a finished change that a member can try, without waiting for the work still going on.

A version is one commit, and it goes online exactly as its pull request tested it, whatever `next` receives in the meantime, see [0036](../../../docs/adr/0036-release-from-a-frozen-commit.md).

1. Start a branch from the last commit of `next`, unless its CI is already red. Do not wait for that run: the pull request of the version plays every check on the same content. Run `pnpm run release` and commit the result as `chore(release): X.Y.Z`. That commit is the version: nothing else goes in its branch. A fix goes to `next` first, then the version is prepared again.
2. Open the pull request on `master`, the only one that targets it, with the same title. The CI reads it at that moment to test the version alone, without anything else.
3. Merge it with a **merge commit**, never with squash, so that the tested commit itself enters `master`:

   ```bash
   gh api -X PUT repos/Affy657/decaps/pulls/<number>/merge -f merge_method=merge -f sha=<release commit> -f commit_title='chore(release): merge X.Y.Z (#<number>)'
   ```

4. Start `Release`. Until the beta opens, it needs no yes, see [0043](../../../docs/adr/0043-versions-without-asking-until-the-beta.md). After that, ask Adrien for each version. It does not wait for the CI of `master`.
5. Give the version back to `next`, with a pull request from `master` to `next` merged by a **merge commit** too. Otherwise its changes would be told again in the following version.
6. Tell Adrien what went online and what to try, with a screenshot of each screen that changed. The browser tests already take them: `e2e/phoneSizes.spec.ts` for the screens and `e2e/simulations.spec.ts` for the cases of the blue flask, run with `--project=narrow-android --output <folder>` and `-g <name of the screen>`. Choose a case with content rather than an empty form.

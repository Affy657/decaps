---
name: dev-feature
description: Carry a feature or a piece of the development plan from the brief to a merged pull request. Use with "/dev-feature <name>", when asked to start, continue or finish a stage of docs/DEVELOPMENT-PLAN.md, a ticket of the board, or any feature of the product.
argument-hint: '[feature, stage of the plan or ticket]'
---

# From a brief to `next`

`$ARGUMENTS` names a piece of `docs/DEVELOPMENT-PLAN.md` or a ticket of the board. A stage of the plan is several pieces. Each piece is one pull request that works on its own, the smallest useful one first.

## Contract with Adrien

Adrien steps in three times at most: the **brief** if it leaves a product choice open, the **mockup** if a new screen has none, the **result** if a member sees the change. On top of that come the [trials](../../../docs/DEVELOPMENT-PLAN.md#the-trials) of the plan, where they hold the app. Between these points, everything follows without asking "shall I continue?".

- At a **STOP**, end the message with the question and wait. Meanwhile, work only on what the answer cannot change.
- One message, one to three questions, the recommendation first.
- Also ask before anything that costs money, creates an account or cannot be undone.

## 1. Prepare

1. Read the piece with its "done when", the decisions of `docs/adr` that it names, and the matching part of `docs/ARCHITECTURE.md`.
2. Check the open pull requests and branches, so as not to redo or cross someone's work. If a trial of the plan is waiting for Adrien's answer, do not start the screens that come after it.
3. Start a branch from an up-to-date `origin/next`. Read the code of the area and the closest existing feature.

In an online session, commit and push often: uncommitted work can disappear.

## 2. Brief

Write it short. The tests, the mockup and the review follow it:

1. what the piece does, seen by each role: visitor, member, admin;
2. the edge cases: empty, duplicate, limit, no access, offline, double tap, slow server, French and English, data that already exists. For each text, number and list, the longest it can be and what the screen does then, see "Limits" in `.claude/rules/design.md`;
3. what it leaves out;
4. the acceptance criteria, one per behavior, each testable alone;
5. the test cases to add to the blue flask: every edge case above that Adrien could not reach alone on his phone, see [web.md](../../rules/web.md#test-cases).

If the plan and the code settle everything, share the brief and continue. If a product choice remains: **STOP.** Do not bring back an idea that `docs/PLAN.md` lists as refused.

## 3. Mockup, if the screen changes

- The approved mockup of `docs/ART-DIRECTION.md` is the reference. A screen that it covers needs nothing more.
- The screens of version 0.1.0 predate this art direction. Never show them to Adrien as a result, and never copy their look.
- For a missing screen, draw it at phone size from the real tokens and components, in light and dark, with its empty, loading and error states and its final texts. Show two or three options only when a choice is open. **STOP.**
- Draw what was asked. An extra idea is one line in the message.

## 4. Build, in TDD

Take one acceptance criterion at a time:

- red: write its test at the lowest level that can observe it, run it, and see it fail for the right reason;
- green: write the least code that makes it pass;
- clean up: names, duplication, layers, with the tests still green.

Go through the layers in order: domain, use case, adapter, route, contract, then the front. A browser test is for a path across several pages.

## 5. Try it

Play each criterion with the `verify` skill, edge cases included, in Chromium and WebKit, on every size of phone. Compare with the mockup. Look for cut text, overlaps, sideways scrolling, a broken dark theme, console errors.

## 6. Finish

1. Open each new test case from the blue flask, then update the documents that the change makes wrong, and add a file in `changes` if a user can see it. Something noticed on the way goes to `docs/BACKLOG.md`, not in this pull request.
2. Open the pull request on `next`, then follow the `finish-pr` skill: review, fixes, checks.
3. If a member sees the change, show it once the review is done: screenshots of the main states or a short video, what to look at, what could not be checked. **STOP.** Adrien's approval is worth the merge. A problem reported means a test, a fix and a review of the new part.
4. Merge, and follow the CI of `next` until it has tested the change.

## 7. Close

- Update the plan or the ticket. Keep the product choices made on the way in the documents.
- A stage of the plan is done when the CI is green, it is online, and Adrien has tried it on a phone. Stages before the first deployment have no online part. Then propose a release.

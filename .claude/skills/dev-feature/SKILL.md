---
name: dev-feature
description: Carry a feature or a piece of the development plan from the brief to a merged pull request. Use with "/dev-feature <name>", when asked to start, continue or finish a stage of docs/DEVELOPMENT-PLAN.md, a ticket of the board, or any feature of the product.
argument-hint: '[feature, stage of the plan or ticket]'
---

# From a brief to `next`

`$ARGUMENTS` names a piece of `docs/DEVELOPMENT-PLAN.md` or a ticket of the board. A stage of the plan is several pieces. Each piece is one pull request that works on its own, the smallest useful one first.

## Contract with Adrien

Adrien steps in twice at most: the **brief** if it leaves a product choice open, the **mockup** as soon as a screen changes. The merge is never asked. On top of that come the [trials](../../../docs/DEVELOPMENT-PLAN.md#the-trials) of the plan, where they hold the app. Between these points, everything follows without asking "shall I continue?".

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

## 3. Mockup, if a screen changes

**Adrien chooses the screen before it is coded**, a new one or one that exists already, see [0069](../../../docs/adr/0069-adrien-chooses-each-screen.md). The approved mockup of `docs/ART-DIRECTION.md` gives the style, it does not replace this step.

Skip it only when:

- nothing changes on the screen;
- a fault is repaired, and the screen looks again as it was meant to;
- a text is reworded without moving anything;
- Adrien already chose the drawing of this change.

In doubt, draw.

1. **Draw two or three versions**, A, B and C. They differ in what a member notices: what comes first, how it is grouped, how many touches it takes. The same screen in two colors is one version. They keep the art direction, unless the piece is a graphic redesign: then their look differs too.
2. **Start from the real screen**, at phone size, with the real tokens and components and the invented beers of `catalogue`. When the screen exists already, show it as it is today next to the versions.
3. **Show what decides**: the usual state with its final texts, in light and dark, then the empty, loading and error states and the longest content. An animation plays by itself. For a screen of the admin, show the computer too.
4. **Publish one private page that opens on a phone**, with the versions side by side. Keep its source in the shared folder of the project, never in the repository.
5. **Ask for the choice**: the link, a picture of each version, one advantage and one drawback for each, and the one you recommend. **STOP.**

Draw what was asked. An extra idea is one line in the message. The screens of version 0.1.0 predate the art direction: never copy their look.

Until Adrien answers, code nothing of the screen. The domain, the API and their tests can go on, when every version needs them alike. If the answer mixes two versions or asks for a change, draw it again and ask again. The chosen version is the reference of the steps that follow, and `docs/ART-DIRECTION.md` keeps it when it replaces an approved screen.

## 4. Build, in TDD

Take one acceptance criterion at a time:

- red: write its test at the lowest level that can observe it, run it, and see it fail for the right reason;
- green: write the least code that makes it pass;
- clean up: names, duplication, layers, with the tests still green.

Go through the layers in order: domain, use case, adapter, route, contract, then the front. A browser test is for a path across several pages.

## 5. Try it

Play each criterion with the `verify` skill, edge cases included, in Chromium and WebKit, on every size of phone. Compare with the version that Adrien chose. Look for cut text, overlaps, sideways scrolling, a broken dark theme, console errors.

## 6. Finish

1. Open each new test case from the blue flask, then update the documents that the change makes wrong, and add a file in `changes` if a user can see it. Something noticed on the way goes to `docs/BACKLOG.md`, not in this pull request.
2. Open the pull request on `next`, then follow the `finish-pr` skill: review, fixes, checks.
3. Merge, and follow the CI of `next` until it has tested the change.
4. If a member sees the change, show it: screenshots of the main states or a short video, what to look at, what could not be checked. A problem reported means a test, a fix and a new pull request.

## 7. Close

- Update the plan or the ticket. Keep the product choices made on the way in the documents.
- A stage of the plan is done when the CI is green, it is online, and Adrien has tried it on a phone. Stages before the first deployment have no online part. Then propose a release.

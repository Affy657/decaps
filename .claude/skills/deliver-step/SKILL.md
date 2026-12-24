---
name: deliver-step
description: Carry one piece of the development plan from reading to a merged pull request. Use when asked to start, continue or finish a step or an item of docs/DEVELOPMENT-PLAN.md, or to build a feature of the product.
argument-hint: '[step or item of the plan]'
---

# Deliver a piece of the plan

A step of the plan is several pieces. Each piece is one pull request that works on its own.

## 1. Frame

1. Read the step in `docs/DEVELOPMENT-PLAN.md`, with its "done when", then `docs/HANDOVER.md` if it exists.
2. Read the decisions of `docs/adr` that it names, and the matching part of `docs/ARCHITECTURE.md`.
3. For a screen, read `docs/ART-DIRECTION.md` with its list of what the mockup lacks, and look at the mockup.
4. Check the open pull requests and branches, so as not to redo or cross someone's work.
5. Write a short brief, which the tests and the review then follow:
   - what the piece does, seen by each role: visitor, member, admin;
   - the edge cases: empty, duplicate, limit, no access, offline, double tap, slow server, data that already exists;
   - what it leaves out;
   - the acceptance criteria, one per behavior, each testable alone.

Ask Adrien only for what changes the product, costs money, creates an account or cannot be undone: one message, one to three questions, the recommendation first. For the rest, choose and say so. When the mockup lacks a screen, show a drawing before coding it. Do not bring back an idea that `docs/PLAN.md` lists as refused.

## 2. Build

1. Start a branch from an up-to-date `master`.
2. Take one acceptance criterion at a time, in TDD:
   - red: write its test at the lowest level that can observe it, run it, and see it fail for the right reason;
   - green: write the least code that makes it pass;
   - clean up: names, duplication, layers, with the tests still green.
3. Go through the layers in order: domain, use case, adapter, route, contract, then the front.
4. Commit and push often: an online session can lose uncommitted work.

## 3. Deliver

1. Try each criterion in the app with the `verify` skill, edge cases included.
2. Update the documents that the change makes wrong, and the changelog if a user can see it. Something noticed on the way goes to `docs/BACKLOG.md`, not in this pull request.
3. Open the pull request, then follow the `finish-pr` skill: review, fixes, CI, merge.

## 4. Close a step

A step is done when the full CI is green, it is online, and Adrien has tried it on their phone. Steps before the first deployment have no online part. Then update the plan, and propose a release.

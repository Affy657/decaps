---
name: deliver-step
description: Carry one piece of the development plan from reading to a pull request ready to merge. Use when asked to start, continue or finish a step or an item of docs/DEVELOPMENT-PLAN.md, or to build a feature of the product.
argument-hint: '[step or item of the plan]'
---

# Deliver a piece of the plan

A step of the plan is several pieces. Each piece is one pull request that works on its own.

## 1. Frame

1. Read the step in `docs/DEVELOPMENT-PLAN.md`, with its "done when", then `docs/HANDOVER.md` if it exists.
2. Read the decisions of `docs/adr` that it names, and the matching part of `docs/ARCHITECTURE.md`.
3. For a screen, read `docs/ART-DIRECTION.md` with its list of what the mockup lacks, and look at the mockup.
4. Check the open pull requests and branches, so as not to redo or cross someone's work.
5. Say in a few lines what the piece contains and what it leaves out.

Ask Adrien only for what changes the product, costs money, creates an account or cannot be undone. For the rest, choose and say so. Do not bring back an idea that `docs/PLAN.md` lists as refused.

## 2. Build

1. Start a branch from an up-to-date `master`.
2. Write the test, see it fail for the right reason, then write the code.
3. Go through the layers in order: domain, use case, adapter, route, contract, then the front.
4. Commit and push often: an online session can lose uncommitted work.

## 3. Check

1. Run `pnpm run verify <group>` for each group touched.
2. For anything that runs in the app, use the `verify` skill and look at the result.
3. Read the whole diff again. Remove what the piece does not need.

## 4. Deliver

1. Update the documents that the change makes wrong, and the changelog if a user can see it.
2. Open the pull request: what changes, why, how it was checked, what remains.
3. Follow the CI until it is green, and fix the cause of a failure.
4. Leave the merge to Adrien.

## 5. Close a step

A step is done when the full CI is green, it is online, and Adrien has tried it on their phone. Steps before the first deployment have no online part. Then update the plan, and propose a release.

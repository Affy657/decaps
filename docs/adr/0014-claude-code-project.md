# 0014 A Claude project, with the rules in the repository

- Status: Accepted
- Date: 2026-12-24

## Context

Everything currently happens in a single long conversation. It gets summarized, forgets, and mixes product, design and code.

## Decision

**The repository carries what needs to be known. The Claude project carries the environment.**

- **In the repository**: a short `AGENTS.md`, rules per area in `.claude/rules` (front end, design, interface text, API, catalog, quality gates), and procedures in `.claude/skills`: carry a feature, check the app for real, review and merge, process a batch of photos.
- **A "Décaps'" Claude Code project**: the repository, a few instructions, its memory, and an online environment with .NET 10 and the test browsers.
- **One subject, one conversation**, on its own branch.

| Where | What |
|---|---|
| Online | The code and its tests |
| On the PC | The photos, the phone trials, the deployments |

## Alternatives ruled out

- **A classic claude.ai project**: it stores discussions and files, with no link to the repository.
- **Keeping everything on the PC**: possible, but the PC has to stay on and the environment has to be rebuilt by hand.

## Consequences

- Claude Code projects are in public beta. Nothing important lives only in them.
- The online environment does not read `.claude/settings.json`, and its variables are visible: **no secret in them**.
- `cdn.playwright.dev` has to be allowed, and we have to check that the full verification passes online.
- An online thread works on a branch. Claude reviews its own pull request and merges it once the CI is green. A change that a member sees waits for Adrien's approval.

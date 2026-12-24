# 0011 A neutral identifier for every beer

- Status: Accepted
- Date: 2026-12-24

## Context

A beer is currently identified by its name, like `1664-blanc`. If the name is corrected or if two entries merge, the identifier lies, and everything that points to it has to be redone.

## Decision

Every beer receives a meaningless identifier (UUID version 7), which never changes. A merged entry leaves a redirect to the one that replaces it.

## Alternatives ruled out

- **Keeping the name**: readable, but wrong at the first correction.
- **A simple number**: it reveals the size of the catalog, and two databases can no longer be combined.

## Consequences

- To be done now: the production catalog does not exist yet, so the change is free.
- The test files keep their readable name. The loader computes the identifier from it (UUID version 8), so that loading them again finds the same beer.

# 0020 A catalog made from zero, without Open Food Facts anywhere

- Status: Accepted
- Date: 2026-12-24

## Context

[Decision 0006](0006-own-catalog.md) kept Open Food Facts for tests. Its data was only there to see how the app would look, and it kept coming back in the mockup and in the tests.

## Decision

We make every entry, code and photo of the catalog ourselves, from zero. **Open Food Facts is no longer used anywhere**: not in the app, the tests or the mockup.

- An entry comes from the label, our photo or the photo of a member. Since [0038](0038-entries-from-public-sources.md), it can also come from public sources.
- Tests and mockups use invented beers, with codes that start with `02`, which no real product uses. The loader refuses to send them to production.

## Alternatives ruled out

- **Keeping it for tests only**: a photo or a code ends up being copied, and its license follows.
- **Automatic photo cut-out behind the app**: photos are prepared in batches in our sessions, with a human eye.

## Consequences

- The catalog starts almost empty: adding an unknown beer is as important as scanning.
- The old trials keep their results in the documents, not their data.

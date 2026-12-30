# 0012 XP, level and leaderboard computed on read

- Status: Accepted, except the number of facts paid by an approved change, see [0062](0062-thank-who-completes-a-page.md)
- Date: 2026-12-24

## Context

The XP scale will be adjusted with usage. A total stored in the database becomes wrong at the first change, or at the first badly handled deletion.

## Decision

No total is stored. XP, level, number of beers and leaderboard are computed from the collection and the checked additions. The scale lives in a single place in the code.

## Alternatives ruled out

- **Storing the totals**: faster at large scale, but they have to be repaired.
- **A log of every XP gain**: useful for a history nobody asks for.

## Consequences

- Changing the scale recomputes everyone's level: we avoid lowering a value after opening.
- To be reconsidered if a leaderboard becomes slow. At a few thousand rows, that is not the case. Since 2026-12-30 the database groups the beers by color and style before the API counts, which keeps 40,000 rows under half a second.

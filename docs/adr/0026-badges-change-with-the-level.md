# 0026 Badges change with the level

- Status: Accepted
- Date: 2026-12-25

## Context

A level changed nothing, and friends hardly saw it. The plan said "no rarity, no badges", to keep the app simple. Adrien chose on 2026-12-25, from drawings, that the badge of a member changes with their level.

## Decision

A badge wears a ring from some levels on: copper at 3, silver at 6, gold at 10, ruby at 15, emerald at 20 and brewer at 30. These are the **tiers**. The color, the photo and the initial stay those of the member.

- The list of the tiers is written once, in `TierStep`. The API gives the tier of a member wherever it gives their badge, and what is left before each tier with the collection. The app never compares a level itself.
- Like the level, see [0012](0012-computed-counters.md), a tier is computed when it is read, for all the members of an answer at once. Losing a level can lose the ring.
- The admin pages keep the plain badge, since a level says nothing about an addition to check.

A tier follows the level only, so it rewards what XP rewards: recording different beers and helping the catalog, never the quantity drunk. There is no other thing to collect.

## Alternatives ruled out

- **Badges to unlock**, such as ten stouts or a beer every week: it would encourage drinking, and it is one more list to follow.
- **Storing the tier of each member**: it would have to be repaired after a deletion, a merge or a correction.

## Consequences

- The lists of friends read the beers of every member that they show. With many friends, this reading is the first thing to look at if they become slow.
- Changing the levels of the tiers changes the badge of everyone at once, without a migration.

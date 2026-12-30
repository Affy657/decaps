# 0075 A leaderboard of the world

- Status: Accepted, completed by [0081](0081-leaderboards-by-statistic.md), which ranks by other statistics too, the level included
- Date: 2026-12-30

## Context

The leaderboard only held a member and their friends, so it said nothing to someone who had just arrived. Adrien asked for a second one with everybody, and chose its drawing among several.

## Decision

**`GET /me/leaderboard/world` ranks every member by number of different beers, like the leaderboard of the friends.**

- **It holds the first 100 places, then the place of the member and its two neighbors.** The answer keeps the same size however many members there are.
- **It counts different beers, never drinks.** Scanning the same beer again changes nothing, so nobody climbs by drinking more.
- **A member is in it from the start and can leave it** with "Classement mondial", in the settings. They then see the first places without a rank of their own.
- **It leaves out** a member without a beer, a suspended one, and whoever blocked the reader or was blocked by them. The ranks count what is left, so a hidden member leaves no gap to guess from.
- **It is computed on read**, as every other count, see the architecture document.

The privacy page says that the members see a username this way, and how to leave.

## Alternatives ruled out

- **Asking before showing anybody**: the ranking would open empty at the beta, and its only data, the username, the badge and the number of beers, already shows on the public profile.
- **Every place, page by page**: nobody reads the place 4,000, and a list of all the usernames is what a scraper wants.
- **Ranking by XP or by drinks**: the first mixes in the corrections of the catalog, the second rewards drinking.

## Consequences

- With a lot of members, counting everybody on each read will cost more. The query groups the beers in the database, and a stored count can replace it without changing the contract.

# 0081 Leaderboards by statistic

- Status: Accepted
- Date: 2026-12-30

## Context

Both leaderboards only counted different beers, so the same members always held the first places. Adrien asked for rankings by several statistics, and named the number of formats and the level. He chose, among three drawings, a button that changes the statistic of the page.

## Decision

**A leaderboard ranks by one of eight statistics: beers, formats, level, complete albums, breweries, countries, styles, and beers that nobody had before.** It opens on the beers.

- **`GET /me/leaderboard` gives the eight scores of each friend**, and the app ranks them. Changing the statistic asks nothing of the server.
- **`GET /me/leaderboard/world?by=` ranks the world by one statistic**, with the same first 100 places and neighbors as before. `GET /me/leaderboard/world/ranks` gives the rank of the reader in each one, for the sheet that lists them.
- **No statistic counts drinks.** Scanning the same format again changes no score.
- **The world leaves out a member without a score in the statistic**, as it left out the ones without a beer. The friends keep them, at the end.
- **The rank is computed in the API**, from the scores of everybody. The level needs the scale of the XP, which only `Progress` knows, and a copy of it in SQL would drift.

This replaces two choices of [0075](0075-a-leaderboard-of-the-world.md): ranking by level was ruled out because it mixes in the help given to the catalog. It is now one ranking among eight, wanted for that very reason, and the default stays the beers.

## Alternatives ruled out

- **The volume, the number of scans or the strength of the beers**: they reward drinking.
- **The average rating or the hearts**: they are opinions, and a ranking would push members to change them.
- **One route per statistic**: eight addresses for the same answer.

## Consequences

- Each reading of the world counts the collections of every member: 0.2 seconds for 2,000 members with 20 beers each, measured on 2026-12-30. The discoveries are a `UNION` for that reason: written with an `OR`, the same count took up to 19 seconds on tables that Postgres had not analyzed yet.
- A stored count can still replace it without changing the contract.

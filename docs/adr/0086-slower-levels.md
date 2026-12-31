# 0086 Slower levels, and less for the first to arrive

- Status: Accepted
- Date: 2026-12-31

## Context

Adrien reached level 9 with 10 beers and found it too fast. His 450 XP came from the help to the catalog for 250, from the beers for 100, from the first times for 80 and from the formats for 20. Nobody else was there, so every beer that he added was a discovery, see [0045](0045-discover-a-beer-of-the-catalog.md).

The same 10 beers added after him would have given 200 XP and level 5. Four levels rewarded the order of arrival, not the collection. The first friends were about to be invited, and a scale is best changed before anyone loses a level, see [0012](0012-computed-counters.md).

## Decision

- **A discovery gives 5 XP instead of 20**, as much as any other help to the catalog.
- **The first beer of a color or a style gives 5 XP instead of 10**, as much as a new brand.
- **Level 1 still costs 10 XP, then each level costs 15 more than the previous one**, instead of 10. A first beer always gives level 1, even before anyone checks it.

The rest stays: 10 XP for a beer, 5 for a format, a brand, a barcode, a photo or an accepted fact. The levels of the tiers stay too.

| Same 10 beers | Before | After |
|---|---|---|
| Added first | Level 9 | Level 5 |
| Added after someone else | Level 5 | Level 4 |

## Alternatives ruled out

- **Changing the gains alone**: level 7 for the first one, and the large collections climb almost as fast as before.
- **Changing the cost of the levels alone**: level 7 against level 5, and more than half of the XP still comes from arriving first.

## Consequences

- Nothing is written in the database: the levels are computed on read, and change with the version.
- Level 30, the brewer, takes 6,825 XP instead of 4,650.
- The members who come later stay slightly behind for the same collection, by one level at 10 beers.

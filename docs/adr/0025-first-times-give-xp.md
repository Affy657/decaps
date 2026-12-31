# 0025 First times give XP

- Status: Accepted, its values changed by [0086](0086-slower-levels.md)
- Date: 2026-12-25

## Context

Every new beer gave the same 10 XP, so the fastest way to a level was more of the same beers. The scale is meant to reward recording beers, never the quantity drunk. Adrien chose on 2026-12-25 to give more to variety.

## Decision

The first beer of a color or a style gives 10 XP more, and the first of a brand 5 more. Like the rest, see [0012](0012-computed-counters.md), it is computed from the collection: one gain for each different color, style and brand, whatever the order.

After a scan, the app has to say what the beer brought. A first time belongs to the beer that arrived first, so that a scan sent again gives the same answer, even when other beers came since.

Two brands that only differ by their capitals are the same one. A color, a style or a brand that the entry does not give earns nothing until it is filled in.

## Alternatives ruled out

- **More XP for a strong beer, a streak of days or a number of beers in a month**: it would encourage drinking.
- **Storing each first time**: it would have to be repaired after a deletion, a merge or a correction.

## Consequences

- The gains of the colors and the styles end: 170 XP at most. Only the brands go on.
- The members of the first days went up a few levels at once.
- Correcting the color, the style or the brand of an entry can move the level of those who have it.

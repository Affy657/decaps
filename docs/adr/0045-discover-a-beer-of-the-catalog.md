# 0045 The first member who adds a beer of the catalog discovers it

- Status: Accepted, completed by [0074](0074-a-beer-written-ahead-is-found-by-its-first-scan.md), its XP changed by [0086](0086-slower-levels.md)
- Date: 2026-12-28

## Context

Since 2026-12-28 the catalog holds real beers that no member has scanned: we wrote their pages from their barcodes, without a photo. The first member to add one got "Nouvelle bière" and 10 XP, as if everyone had it. A beer that the catalog did not know gave "Du jamais vu" and 20 XP more. Adrien asked that both count as a new beer in the app.

## Decision

A beer that no other member has is a discovery for the one who adds it: "Du jamais vu", 20 XP more, and the sparkle in the activity of the friends.

- The XP comes at once. It waits for a check only when the member created the entry, because only then can it be made up.
- A beer that a member sent to the catalog is never discovered again: its author already earns the 20 XP.
- The collection keeps the fact, `is_discovery`, on the beer of the member. The XP is still computed on read, see [0012](0012-computed-counters.md).
- Removing the beer removes its XP, and leaves the discovery to the next member if nobody else has it.
- Only the beer counts. A format that nobody had, of a beer that someone has, is an ordinary new format.
- Reading a code said nothing of it until 2026-12-30, so as not to push anyone to drink. It is now announced with the scan, see [0082](0082-the-celebration-comes-with-the-scan.md).

## Alternatives ruled out

- **Computing who came first from the dates**: when the first member removes the beer, the second would gain XP days later without doing anything.
- **Waiting for a photo before giving the XP**: the page is already checked, and a photo is a help, not a proof.

## Consequences

- The first members will discover most of the catalog, and climb faster than those who come later, as they already did with unknown beers.
- The beers added before this decision are not discoveries.
- Two members who add the same beer in the same second both discover it.
- A member who disputes the beer of a code loses the discovery that came with it.

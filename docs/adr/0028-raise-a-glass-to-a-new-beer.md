# 0028 Raise a glass to a friend's new beer

- Status: Accepted
- Date: 2026-12-25

## Context

The activity shows the new beers of your friends, and nothing could be answered to them. Adrien approved the idea of two glasses to clink under each one, a notification for the friend, and the names of those who did it. The heart already exists, but it is an opinion on a beer, and private.

## Decision

- **A cheer answers what a friend did, not the beer.** It hangs on the scan that added the beer to their collection. The beer removed then scanned again is another discovery, and starts without a cheer. Undoing the removal gives the cheers back, and merging two entries of the catalog moves them, because the scan stays the same.
- **Every new beer of the activity can be cheered**, not only one that nobody had added before.
- **The names are shown** to everyone who sees the beer in the activity, the first one and how many others when there are more than two, and all of them to the friend on the page of their beer. The Privacy page says it.
- **No XP**, for the one who gives nor for the one who receives: it would reward asking for cheers, and scanning more to get them.
- **A cheer can be taken back**, and never goes to yourself.

## Alternatives ruled out

- **A cheer on the member and the beer**: it would come back on a later discovery that nobody saw, and be lost in a merge.
- **Several reactions to choose from**: more to read under a tile a third of a phone wide, for the same message.

## Consequences

- When a merge joins two beers that a member both had, only the cheers of the older scan are kept.
- When a code leaves a beer for another one, the cheers follow the scan that added the beer. The beer that keeps other formats starts again from the oldest of them, without a cheer.
- A cheer whose beer is gone is erased the following night by `erase-expired`.

# 0030 A scan reads, a button adds

- Status: Accepted
- Date: 2026-12-25

## Context

A scan added the beer at once, with its XP, and the friends saw it. A member in a shop who only wanted to know whether they had a beer added one that they never tasted.

## Decision

Reading a code and adding a beer are two calls.

- `GET /codes/{gtin}` never writes. It tells whether the member has the beer, and in which format. For a beer that they do not have, it gives the ratings of their friends.
- `POST /me/scans` adds the beer as before, when the member touches "Ajouter la bière", which read "Je l'ai goûtée" until 2026-12-28. The same press saves the rating and the taste since 2026-12-29, see [0054](0054-one-press-adds-the-beer-and-its-opinion.md).

The number of the scan is still created by the phone and still sent again after a bad network, so adding twice changes nothing.

## Alternatives ruled out

- **Adding at once, with a button to undo**: a member who forgets it keeps a beer never tasted, and the friends may have seen it already.
- **Two modes on the scan screen**: the member has to think of the mode before aiming.
- **One route with an option that tells whether to add**: a route that writes or not depending on a field is easy to call wrongly.

## Consequences

- Each real tasting takes one more touch, and a forgotten touch leaves the beer out.
- A code that gives the wrong beer is disputed on that screen, which adds the beer first when it is not there yet, see [0082](0082-the-celebration-comes-with-the-scan.md): "Pas la bonne ?" then puts the right beer in the collection.
- An installed version from before still adds the beer at once, because `POST /me/scans` did not change.
- Reading never counts in the [limit on new beers](0029-limit-new-beers.md). An unknown code is still refused beyond it, before its photo.
- An unknown code still asks for its photo at once: nothing is added until the form is sent.

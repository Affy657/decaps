# 0053 A wish list that empties itself

- Status: Accepted
- Date: 2026-12-29

## Context

A friend sends a beer, or a member sees one on a profile, and nothing helps them to remember it. The plan kept a to-taste list for the day when the catalog holds enough beers. Adrien asked for it now: a button on the beer, a list, and the hunt is on.

## Decision

- **`wishes` keeps the member, the beer and the day**, once for each beer. `PUT` and `DELETE /me/wishes/{beer}` can be sent twice without harm.
- **The page of a beer that the member does not have carries the button.** The card of a sent beer and the collection of a friend both lead there, so the button exists in one place.
- **A beer leaves the list when it joins the collection, and this is computed on read.** The scan and the addition know nothing about wishes. A beer removed from the collection, or given back by the undo, finds its place in the list again.
- **The list is private.** No other member sees it, not even as a count, and nobody is notified.
- **A wish earns no XP**: only recording a beer is rewarded, and nothing pushes to drink.
- **The list shows the format that most members have**, because a beer has no photo without a format. It shows the cap of the app when nobody has the beer any more.

## Alternatives ruled out

- **Deleting the wish at the addition**: one more write on the path of the scan, and a wish lost when the member undoes the addition.
- **A button on each card of the activity and of a profile**: these cards already open the beer, and a second target on each of them would crowd the lists.
- **An entry above the beers of the collection**: Adrien finds that its header already takes a lot of the screen.

## Consequences

- A wish on a beer that the member has stays in the database, hidden.
- Merging two beers moves the wishes, and deleting a beer or an account deletes them.
- The spreadsheet of the data of a member does not hold the list. The page says so.

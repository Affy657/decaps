# 0059 Cans that are not beers have a shelf of their own

- Status: Accepted
- Date: 2026-12-29

## Context

Friends of Adrien collect the cans of energy drinks. He wants the app to take them with a joke, "Ceci n'est pas une bière", that nobody reads as a bug or as a scan let through by mistake.

A beer has a color, a style, a strength and a brewery. It gives XP, counts in the leaderboard and feeds the shared tastes. None of that means anything for an energy drink, and a can counted as a beer would distort all of it.

## Decision

- **An `Extra` is not a beer.** It has its own tables, routes and page. "Hors-série" is its name in the app, "Oddities" in English.
- **A code means one thing.** It opens a beer or an extra, never both, and the seed refuses a code written twice.
- **The scan has an answer of its own**, `notABeer`. The screen is the one of a scanned beer, with the title of the joke and a red cap, chosen by Adrien.
- **A rating and a heart, without the five flavors**, which describe beers.
- **No XP, no place in the leaderboard nor in the shared tastes, no news in the activity**, and none of the limits of additions, since a can already in our catalog earns nothing.
- **A closed list of families**, which starts with the energy drinks. Another family is a decision, with its own words.
- **The shelf opens from a card at the top of the profile**, and looks like the collection. Adrien ruled out one more row on the page of the collection, which is already crowded.
- **Only the member sees their extras.** Their friends see beers. Since [0077](0077-every-collection-of-a-member-is-open.md), the others see them too.
- Nothing in the app speaks of mixing an energy drink with alcohol.

## Alternatives ruled out

- **A beer with a flag**: every count, filter, average and page would have to remember to leave it out.
- **Refusing the can with a joke**: nothing would be left to collect.
- **Tabs or cards on the page of the collection**: they push the beers down.

## Consequences

- The shelf of the collection became a component that both pages use. A `Shelf` says what can be sorted, filtered and searched.
- Without a can in the catalog, nothing shows: a card without anything behind it stays hidden, and an unknown can still goes through the addition of an unknown beer. Members add them since [0064](0064-members-add-the-cans.md).
- The export of a member's data has one more sheet once they have a can, and deleting the account deletes their extras.
- An installed app that has not updated yet does not know the extras: it asks for the format of a can as if it were a beer. The first real cans join the catalog only once this version has reached the phones.

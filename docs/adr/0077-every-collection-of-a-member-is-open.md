# 0077 Every collection of a member is open to the others

- Status: Accepted
- Date: 2026-12-30

## Context

A profile showed four figures, of which only the beers opened something on the profile of another member. Adrien wants each figure to be a collection to complete, and to reach every collection of a member from their profile.

The formats and the series come from the beers, which every member could already read. The cans that are not beers could not: [0059](0059-cans-that-are-not-beers.md) kept them for their owner.

## Decision

- **`GET /members/{username}/extras` gives the cans of a member to the others**, with their ratings, and the profile gives their count. A blocked, suspended or unknown member answers like the rest of a profile.
- **A can that no admin checked stays out**, of the list and of the count, unless the reader has it too, because a member typed its name, see [0060](0060-hide-the-name-of-an-unchecked-beer.md).
- **The hearts and the photos stay with their owner**, as for the beers.
- **The series of a member are computed on the phone**, from the list of the series and the collection of that member. Nothing new is stored or sent.
- **A series counts once it is complete.** The profile never shows a total, which grows with the catalog and would say nothing.
- **The privacy page says it**: it names the cans among what the members see.

## Alternatives ruled out

- **A switch to hide the cans**: the beers have none, and a rule of its own for a few cans would surprise.
- **The number of series sent by the API**: the phone already computes it for the member, and a second rule could disagree with the first.

## Consequences

- The API still sends the average rating and the level of a member, because an installed app that has not updated yet reads them. They leave the contract once nobody uses such a version.
- The series and the cans of a member have a page each, built with the shelves of yours. A series opened from there shows what that member found, under "La caisse de Lucas", never your own progress.

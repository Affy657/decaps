# 0046 Members send the photo that a beer of the catalog misses

- Status: Accepted, for each format of a beer since [0055](0055-one-photo-per-format.md). A photo that cannot be cut out is taken again since [0087](0087-ask-for-another-photo.md), and a member suggests a better one since [0096](0096-members-suggest-a-better-photo.md)
- Date: 2026-12-28

## Context

Hundreds of beers of the catalog have a page written from their barcode, and no photo. We cannot photograph them all, and we take no photo from the web nor from Open Food Facts. The members who hold these beers can. Until now, a member could only send a photo with an unknown beer.

## Decision

The page of a beer in the collection offers to take its photo when the catalog has none and no member has sent one that is waiting or approved.

- The photo is an addition like the others: it goes through the same queue, counts in the same 30 a day, and a member whose additions are blocked cannot send one.
- The author sees it at once on their own page of the beer. The others see it only once it is ready in the catalog, cut out by us.
- It earns 5 XP once approved, as much as a new barcode.
- Rejecting the photo removes only the photo. The beer and its barcode were already right and stay in the collection. The page offers to take another one.
- `is_photo` marks these additions in the database. The beer that it names is the one of the member's collection, never typed again.

## Alternatives ruled out

- **Asking for the photo during the scan, before the addition**: it slows down what members do most, and the beer is already known.
- **Showing the photo to everyone at once**: nobody would have looked at it.
- **Letting several members send one**: only one would be used, and the others would have worked for nothing.

## Consequences

- An older version of the API, put back online, would read such a photo as a new code for a known beer. Its rejection there would remove the beer from the collection of its author.
- Two members who open the camera before either has sent can both send a photo of the same beer. The admin sees both, and keeps the ones that help.
- The queue of the admin has a new list, "Photos envoyées", and `fetch` gives the kind of each addition.

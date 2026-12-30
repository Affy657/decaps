# 0074 A beer written ahead is found by its first scan

- Status: Accepted, completes [0045](0045-discover-a-beer-of-the-catalog.md)
- Date: 2026-12-30

## Context

We wrote hundreds of pages from public sources, see [0038](0038-common-beers-from-public-sources.md), to have series and breweries worth completing. Nobody checked them on a real can, and none has a photo. The first member who scanned one saw a page with facts and an empty frame, while a beer that the catalog did not know asked for its photo and its name. Adrien asked that both feel the same: what we wrote only serves to file the beer in the right place.

## Decision

1. **A beer that we write without having seen it is marked**, `is_written_ahead`: the lists loaded in production, and what Claude adds from a chat. The mark never leaves.
2. **It is to find** as long as it has no catalog photo, nobody has it, and no addition brings it. This is computed on read, so a beer whose only finder removes it, and whose photo was refused, is to find again.
3. **While it is to find, its code answers `unknownCode`**: same photo, same name, same format, same limit of additions, same refusal for a blocked member.
4. **What the member sends is filed under the beer that we wrote**, without a word about it, even when they picked another one among the suggestions: the admin sees that name. It keeps its page, its brewery and its series, and no second page is born. The member gets "Du jamais vu" and its 20 XP at once, as 0045 says, then the 5 XP of a photo once it is approved.
5. **The addition is a photo with the typed name.** The admin compares both with the page. A refusal deletes the photo only, never the page that series and breweries rely on.
6. **What the member reads wins over what we found on the web.** Their format replaces ours on the code, and they can correct it until the admin approves the photo, like the format of any new code. A strength that differs from ours becomes a suggested change, because the page is seen by everyone.
7. **Our page never shows up during that first scan.** The suggestions under the name, and the question about a beer that looks like it, leave out the one that the code is waiting for. Under any other code they still offer it, so that no second page is born.
8. **The member can say that it is another beer**, as with any known beer, because our barcode may be wrong. A beer that they created themselves still offers no such correction.
9. **A beer that we wrote without its barcode is recognized by its name.** Its code is unknown for good, so the form offers our page like any other. The member who picks it discovers it. When they miss it and type a new beer, the admin merges the two, and the member discovers it all the same.
10. **Until then, only its name and its brewery are shown.** The API leaves out the color, the style, the strength and the story that we wrote, and says `isToFind`: on its page, for a member as for a visitor, in the series, in the wishes, in the suggestions under a name, and in a notification or a scan that comes back to it once its only finder removed it. The app draws a question mark in their place. The admin and Claude still see everything, and the suggestions keep "alcohol free" and write it, so that two beers of the same name are never mixed up. Adrien chose the question marks on 2026-12-30 over a page to complete without them, and over our facts under an "unchecked" stamp.

## Alternatives ruled out

- **Hiding these beers from the catalog**: the series would no longer say which beer is missing, which is what they are for.
- **Creating a second page and merging it later**: the brewery would count two beers and the series none until the admin merges them.
- **Asking "is it this one?" after the scan**: it shows our unchecked facts, which is what the first scan must not do.
- **A new outcome of the scan**: the versions already installed would not know it.

## Consequences

- At first, most of the beers left to find in a series carry a question mark. They go away one by one, as members add these beers.
- A series still draws the outline of the format that we gave to the code. It says a can or a bottle, and nothing more.
- The first member does more than before: a photo, a name and a format, instead of one press.
- Two members who arrive together share nothing: the second one gets the ordinary page, and the photo they just took is erased.
- An energy drink whose code we gave to a beer by mistake is refused as an oddity. Only the admin can free the code.
- The next member who scans it sees an ordinary known beer, even while the photo waits for its check.
- A name typed by the member changes nothing on the page by itself. A name very different from ours means a wrong barcode, for the admin to settle.
- The beers already loaded were marked by the migration: the identifiers made by the loader, and the beers whose name was written from a chat.

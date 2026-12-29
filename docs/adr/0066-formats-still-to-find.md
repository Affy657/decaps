# 0066 Formats still to find

- Status: Accepted
- Date: 2026-12-29

## Context

A beer often comes in several formats, and a member who has two of them cannot tell whether others exist. Adrien wants the missing formats on the page of the beer, with a visual reward once the member has them all, and thought of placing this in the series.

Nothing lists the formats that a beer really has. The catalog only knows those of its barcodes: in the first two lists of real beers, 27 of 64 have several.

## Decision

**The known formats of a beer are those of its barcodes, together with those that the member has.** `GET /api/me/collection` gives them in `knownFormats`, for each beer of the collection.

- **A code that waits for the admin does not count for the others.** A member who misreads a barcode or picks a wrong format would otherwise open a format that does not exist on everyone's page. It counts at once for the member who has it.
- **The page of the beer shows the missing formats** among those of the member, by volume, with a dashed outline. They open nothing. Below, a plank counts them, and turns gold with "Tous les formats !" when nothing is missing. A beer with one known format shows neither.
- **The series get a "Formats" filter**, after their categories: one crate for each beer of the collection with several known formats, the closest to the end first. A crate opens the page of its beer. The search then looks among these beers. Adrien chose this over the page of the beer alone.
- **These crates are computed on the phone**, from the collection. They are not series: nobody writes them, they have no page, and "Toutes" does not count them. The filter follows the bar of the series, so it shows beyond twelve series.
- **Nothing more is earned**: a new format already gives its XP. No notification, no date.

## Alternatives ruled out

- **A list of formats written by hand for each beer**: more exact, but 200 beers to look up and to keep up to date, when each scan already brings its format.
- **Showing the formats of every beer of the catalog**, owned or not: hundreds of crates that a member never started.
- **Hiding the count until the catalog is richer**: the list grows with the scans, and the bubble of the filter says that a new format can still turn up.

## Consequences

- A beer that was complete opens again when a member scans a new format of it.
- A format counts by its container and its volume: a can and a slim can of 33 cl are two formats to find.
- A code filed under the wrong format shows a format that does not exist, until the admin corrects it.

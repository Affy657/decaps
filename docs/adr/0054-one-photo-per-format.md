# 0054 One photo for each format of a beer

- Status: Accepted
- Date: 2026-12-29

## Context

The catalog kept one photo per beer, shown on all its formats. With the first real beers, Adrien added a bottle to a beer that he had as a can: the last photo stood for both formats, and the can looked like it had been photographed again. A bottle and a can of the same beer look nothing alike, and the app shows them side by side.

Nothing was lost in the database. Each addition had kept its own format and its own photo. The app read the latest photo of the member for every format, and the only photo of the catalog too.

## Decision

A photo belongs to a beer **and** a format.

- `beer_photos` holds at most one catalog photo per format. A format without one shows the photo of its member, then its silhouette, never the photo of another format.
- The page of a beer offers to take the photo of the format on screen when it has none, as in [0046](0046-ask-members-for-missing-photos.md).
- The format of a photo sent by a member is the one of its barcode, so that correcting the code corrects the photo. The photo of the catalog follows a correction made by the admin, not one made by a member, and never replaces another photo.
- Where a beer appears without a format, as in a suggestion, it shows the photo of its first format.
- Each photo already online goes to the format that a member photographed first, otherwise to the format of its first barcode.

## Alternatives ruled out

- **Showing the photo of another format until the right one comes**: a member believes that the app mixed up their photos, which is how this was found.
- **A photo on each barcode**: a beer often has several barcodes for the same can.

## Consequences

- A format can miss its photo while the beer has one. The batches list the photographed formats, the list of beers to complete still stops at the first photo.
- The column `beers.photo` stays, no longer written, so that the version before still reads the photos if we go back. The next version that changes the table drops it.

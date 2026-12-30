# 0077 A wall of breweries, and a page of its own for the map

- Status: Accepted, completes [0066](0066-map-of-the-breweries.md) and [0068](0068-pages-by-section.md), completed by [0078](0078-the-logo-of-a-brewery.md)
- Date: 2026-12-30

## Context

The map was the only page of the breweries. It tells where the beers come from, but it is a poor list: a brewery only shows after a touch on a cap or on a country, and nothing presents it. Adrien asked for a real display of the breweries, with their logos if possible, and for the map to be a feature of its own.

## Decision

**`/app/breweries` presents the breweries on beer mats, and the map moves to `/app/map`.**

- Adrien chose among three drawings: a wall of beer mats, one card for each brewery, one shelf for each country.
- **The breweries found come first, then those still to find**, pale. The cap on a beer mat counts the beers that the member has from this brewery. No total is shown.
- **A brewery shows its initials**, without the words that most breweries share, such as Brasserie or Abbaye. Every brewery can be shown that way, so the wall never waits for a picture. The logos come after, on the same beer mats.
- A search by name, kept in the address like the others.
- Both pages belong to the tab of the series. That page shows the first breweries on a shelf, then the small map on another one. The button with a map leads to the map, from there and from the wall.
- Both read `GET /api/breweries`, once.

## Alternatives ruled out

- **One card for each brewery**, with its town and its beers: four on a screen, for a list of more than a hundred.
- **One shelf for each country**: the map already sorts by country.
- **The list and the map as two views of one page**: the map keeps its place in the address, and the two addresses would mix.

## Consequences

- An old address of the map, `/app/breweries?country=be`, opens the wall. It was never in a link that members share.
- The page of a brewery starts with its beer mat, its town and its year. The foam below is left to its story.

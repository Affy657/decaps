# 0066 Map of the breweries

- Status: Accepted, completed by [0077](0077-a-wall-of-breweries.md), except the way in from the profile, see [0068](0068-pages-by-section.md)
- Date: 2026-12-29

## Context

Adrien wants to see where his beers come from. He liked the map drawn for the choice behind [0063](0063-series-of-chosen-beers.md), and left it for the day when each brewery has its place.

A map usually comes from a service that serves pictures of it, tile by tile. That service would learn where each member looks, needs a key or a fee, stays blank without network, and does not look like the rest of the app.

## Decision

**The app draws its own map, and places the breweries on it.**

- **A brewery has coordinates**, latitude and longitude, optional like its city. They are those of the place where the beer is brewed, or of its town: a map of Europe on a phone shows no difference.
- **`GET /api/breweries` answers with every brewery that has at least one beer that the member can see**, its place and the identifiers of its beers. The phone compares them with the collection, as it does for the series, and keeps the answer for the moments without network.
- **A brewery is found once one of its beers is in the collection.** Nothing is stored for the member. No XP, no badge, no date.
- **The countries are paths in one file of the app**, `world.json`, loaded with the page alone. `pnpm run draw:map` writes it from Natural Earth, which is in the public domain, with more detail around Western Europe. Nobody edits it by hand.
- **Caps that would touch become one**, with the number of breweries found under it. A cap with a question mark holds none yet. A group takes the name of its country, of its closest town, or tells how many countries it covers.
- The map opens on France and Belgium, or on the breweries found when none is there. The address of the page keeps the view and the choice, so that the way back from a brewery finds the map as it was.
- The page opens from a card of the profile, as soon as one brewery is found.

## Alternatives ruled out

- **A library of maps with tiles**, such as Leaflet or MapLibre: a third party, its cookies and its terms, for a level of detail that nobody needs here.
- **A world colored by country alone**: simpler, but almost every beer of the first members comes from France and Belgium.
- **The place of the member, or of the shop where they found the beer**: a personal fact that nothing needs.
- **Finding the coordinates from the city by itself**: two towns share a name often enough, and a wrong place looks as true as a right one.

## Consequences

- The migration places the real breweries known on that day. A brewery added later counts at once in its country, and appears on the map once someone fills its coordinates, in the admin or from a chat with Claude, with a source as for the other blanks, see [0049](0049-claude-fills-the-catalog-from-a-chat.md).
- A brewery without coordinates is listed among the missing data of the catalog.
- The countries count what the catalog knows, not every brewery of the world.
- Borders are those of Natural Earth, which shows who controls a place today. They are no opinion of ours.

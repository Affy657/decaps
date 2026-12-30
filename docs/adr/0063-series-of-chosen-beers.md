# 0063 Series of chosen beers

- Status: Accepted, except the way in from the profile, see [0068](0068-pages-by-section.md)
- Date: 2026-12-29

## Context

A collection grows, but nothing in it says what to look for next. Adrien wants something to complete, and thinks first of a beer that exists in many versions: having tasted all of them. Breweries, styles and themes come next, and the list grows over time.

Three directions were drawn: series of chosen beers, grids where any beer that fits fills a square, and a map of the breweries. Adrien chose the series.

## Decision

**A series is a list of 2 to 24 precise beers, written by hand, with a title and a few words that say why they go together.**

- **A beer fills its place as soon as it is in the collection**, whatever its format. Nothing is stored for the member: the phone compares the series with the collection. A beer that leaves the collection empties its place, and a beer already there counts from the first day.
- **Everyone sees the same series.** `GET /api/series` answers with their beers in order. A beer that nobody checked yet stays out, and a series that keeps fewer than two beers waits.
- **A missing beer shows its name**, faded. It opens its page, where the wish list is one tap away.
- **A series brings no XP, no badge and no notification.** It counts different beers, never how many times, and has no date. Nothing says that a beer must be tasted soon.
- **After an addition, the screen of the beer names the series that move on**, three at most, the closest to the end first.
- The series open from a card at the top of the profile, next to the wish list. The collection keeps its screen for the beers.
- **Each series has one category**: a brand, a style, a region or a theme (2026-12-29). It is chosen by hand, because the beers do not tell it: the Corsican beers of one brewery carry three brands. The series written before are themes until they are moved.
- **Beyond twelve series, the page gets a bar like the one of the collection**: a search, a sort and one filter for each category. The search looks in every category. The filter, the sort and the search stay in the address, so that going back finds them again. Adrien chose this bar over one row to slide for each category. A last filter shows the formats to find, see [0067](0067-formats-still-to-find.md).
- **Claude writes the series from a chat**, with `list_series`, `add_series`, `replace_series`, `move_series` and `delete_series`, see [0049](0049-claude-fills-the-catalog-from-a-chat.md). A new series needs no new version of the app.

## Alternatives ruled out

- **Grids where any beer fits**: easier to fill, but no beer in particular is missing, and the first times already count colors and styles.
- **A map of the breweries**: Adrien likes it for later, once each brewery has its place on it.
- **A rule instead of a list**, such as every beer of a brewery: a beer added to the catalog would reopen a finished series, and a theme does not fit in a rule.
- **Computing the progress on the server**: one more answer to keep in step with the collection, for a comparison that takes the phone no time.
- **Series made by the members**: they need a review, like everything that others see.

## Consequences

- A beer that nobody finds near them keeps a series open. The series are therefore written with beers that are sold widely, and a beer that is not made anymore leaves its series.
- A series replaced with one more beer shows as open again for those who had finished it, until the display of [0073](0073-a-finished-series-stays-finished.md) exists.
- When two entries of the same beer merge, the series keep the one that stays, once.
- Unlike the facts of the catalog, a series can be rewritten or deleted by Claude: it is our own choice of beers, it holds nothing that a member wrote, and it is quick to write again. **The admin page keeps no trace of these changes and cannot undo them**: a series deleted by mistake is written again from the chat. The page that approves the access says so.

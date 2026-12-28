# 0027 Breweries and stories

- Status: Accepted
- Date: 2026-12-25

## Context

A beer page says its color, its style and its strength, but not who brews it, where, nor why it has this name. Adrien approved two ideas on 2026-12-25: a page of information for each beer, and a page for each brewery with how many of its beers the member has.

A brand is not a brewery. One brewery often has several brands, and the brand is a word of the beer's name that gives XP, see [0025](0025-first-times-give-xp.md).

## Decision

- **A brewery is an entry of its own**, with its name, its country, its city, its year and its story. A beer points at one brewery, or at none as long as we do not know it.
- **The country belongs to the brewery**, never to the beer, so that it is written once. It is an ISO 3166 code, which `Intl` names in each language.
- **A story is written by us, in French and in English**, 600 characters at most. This is the one exception to [0009](0009-several-languages-from-the-start.md): a story is content of the catalog, like the name of a beer, and no code can stand for it. The API sends both languages and the front shows one. A story in a single language is refused.
- **What we tell about a beer lives in `beer_infos`**, apart from `beers`.
- **The count of a brewery covers the checked beers of our catalog**, and those of the member that are still to check. It is computed on read, see [0012](0012-computed-counters.md).

## Alternatives ruled out

- **A page for each brand**: nothing to add to the database, but nowhere to put a country or a story, and a brewery cut in pieces.
- **Columns in `beers`**: every collection would carry the stories of its beers, and an app or a batch that corrects a beer without knowing them would erase them.
- **Texts in the files of the interface**: each story would need a release.

## Consequences

- A story comes from the label, the brewery, our own tasting or, since [0038](0038-entries-from-public-sources.md), a public source that we noted, in our own words. Nothing comes from Open Food Facts, see [0020](0020-no-open-food-facts-data.md).
- A beer without a brewery or a story shows nothing about them.
- The count is only as complete as our catalog, and the page says so.

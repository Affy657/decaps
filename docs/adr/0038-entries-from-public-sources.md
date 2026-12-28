# 0038 Common beers entered in advance, from public sources

- Status: Accepted
- Date: 2026-12-28

## Context

[Decision 0020](0020-no-open-food-facts-data.md) only let an entry come from a label or a photo. The catalog then starts almost empty, and the first members would scan common beers that nobody has entered. Adrien asked for real breweries and beers to be filled in ahead of time.

## Decision

We also enter common beers and their breweries from public sources: the sites of the breweries, press articles, public product lists and shops.

- **A barcode needs two different sites that give it for that exact format**, on top of a valid check digit. A wrong code is worse than a missing one: it opens the wrong beer.
- The sources of each brewery, beer and code are kept with the batch.
- Stories are written by us, in French and in English, never copied.
- Open Food Facts and its copies stay out, and so does any site whose terms forbid taking its data.
- No photo comes from the web. An entry without one shows its silhouette.
- Adrien reads each list before it goes to production. The loader only adds, and the batch comes with a script that removes it, which stops if a member already uses one of its beers.

## Alternatives ruled out

- **One source for a code**: shops give the code of a pack under the name of the bottle, and public lists hold mistakes.
- **Waiting for the members to add everything**: the beers that everyone drinks would each wait for a first volunteer.

## Consequences

- Nobody has scanned these codes on a real product. A member who finds a wrong one reports it like any other.
- Many formats have no code at first, above all the 25 cl bottles, which shops sell in packs.
- Members still add what is missing, as before.

---
paths:
  - 'catalogue/**'
  - 'apps/api/src/Decaps.Seed/**'
  - 'apps/api/src/Decaps.Domain/Beers/**'
  - 'tools/**'
---

# Catalog

## Data

- **A beer is a brand and a variant.** The container is a format of that beer, not another beer. One beer often has several barcodes. The formats are in `BeerFormat`, and [the architecture](../../docs/ARCHITECTURE.md#3-the-business-rules) says when a volume deserves its own.
- **A beer without alcohol is a beer like any other.** Its strength is `0`, and `null` means that nobody knows it. A drink that is not a beer stays out, whatever its strength, except the families of `ExtraFamily`, which go to `extras.json`, see `docs/adr/0059-*`.
- **Nothing from Open Food Facts, not even for a test or a mockup**: no name, code or photo, see `docs/adr/0020-*`.
- A production entry comes from the label, our photo, the photo of a member, or public sources that we noted, see `docs/adr/0038-*`.
- **A barcode found on the web needs two different sites that give it for that exact format**, because a wrong code opens the wrong beer. One site alone is not enough: leave the code out. A shop often lists the code of the pack under the name of the bottle.
- **A beer that nobody checked on a real can carries `IsWrittenAhead`.** The loader in production and `add_beer` set it, and a new way of entering beers sets it too: without it, the first scan shows our unchecked facts, see `docs/adr/0074-*`. A can that is not a beer carries it too, see `docs/adr/0089-*`.
- A site whose terms forbid taking its data is not a source, and neither is a copy of Open Food Facts. A photo never comes from the web.
- `catalogue/` holds invented beers only, with codes that start with `02`, which no real product uses. A beer in a test follows the same rule.

## Codes

- A barcode is always a `Gtin`: 14 digits, padded with zeros, check digit included. The front converts what the camera reads, the API only accepts the final form.
- The code of a pack is not the code of a beer: `"pack": true` in the file, without a format.
- A code whose format is unknown has `"format": null`. The first member who adds the beer with it chooses it, for everyone after them, and an admin can correct it.

## Seed

- `Decaps.Seed` validates everything, then applies the differences in a single save.
- **It never deletes a beer or a code**: the data of members refers to them.
- **It believes it is in production unless `DOTNET_ENVIRONMENT` says `Development`**: there it refuses the invented beers, and only adds. In development, the files replace what is already there.

## Batches

- `pnpm run photos data/<batch>` plays `fetch`, then `tools/cut-out`, which cuts the beers out and refuses the photos that would look bad.
- An online session, or a computer without the secrets, uses `open_photos_to_cut_out` of the Décaps' connector and `tools/cut-out` with `--link`, see `docs/adr/0095-*`.
- `Decaps.Seed fetch <folder>` writes `queue.json` and the photos of the members, `Decaps.Seed publish <folder>` reads `publication.json`. The `photo-batch` skill describes both files.
- **`publish` applies everything or nothing**, in the order that the rules of the admin need: breweries, infos, logos, entries, codes, photos, new beers approved, duplicates merged, new codes approved, rejections, photos to take again.
- A catalog photo comes in two heights, 320 and 960 px. A batch prepares it as a WebP with a transparent background. `CatalogPhoto` refuses another height, and never keeps metadata, which could tell where it was taken: a JPEG loses it, a WebP that has some is refused.

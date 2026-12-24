---
paths:
  - 'catalogue/**'
  - 'apps/api/src/Decaps.Seed/**'
  - 'apps/api/src/Decaps.Domain/Beers/**'
  - 'tools/**'
---

# Catalogue

## Data

- **A beer is a brand and a variant.** The container is a format of that beer, not another beer. One beer often has several barcodes.
- **Nothing from Open Food Facts reaches production or this repository**: no name, code or photo. Its data stays on Adrien's computer, for tests, see `docs/adr/0006-*`.
- A production entry comes from the label, our photo or the photo of a member.
- `catalogue/` holds invented beers only, with codes that start with `02`, which no real product uses. A new test beer follows the same rule.

## Codes

- A barcode is always a `Gtin`: 14 digits, padded with zeros, check digit included. The front converts what the camera reads, the API only accepts the final form.
- The code of a pack is not the code of a beer.

## Seed

- `Decaps.Seed` validates everything, then applies the differences in a single save.
- **It never deletes a beer**: the data of members refers to it.
- It still deletes the codes missing from the files. This must change to add only before the first member exists.

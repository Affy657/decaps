# 0006 A catalog of our own, Open Food Facts only for tests

- Status: Replaced by [0020](0020-no-open-food-facts-data.md)
- Date: 2026-12-23

## Context

Open Food Facts knows many beers, but its entries are uneven, and using it in production requires crediting it and sharing the database under the same terms.

## Decision

We make the production entries and photos ourselves. The Open Food Facts data stays on the workstation and in the tests, and the loader refuses to send it to production.

## Alternatives ruled out

- **Open Food Facts in production**: more beers right away, but mistakes, uneven photos and a license to follow.
- **Automatic photo cut-out behind the app**: photos are prepared in batches in our sessions, with a human eye.

## Consequences

- The catalog starts almost empty: adding an unknown beer is as important as scanning.
- The catalog taken from Open Food Facts left the repository and its history on 2026-12-24. `catalogue/` only holds invented beers, with internal codes that designate no real product.

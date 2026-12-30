# 0081 Joke about what is not a beer

- Status: Accepted
- Date: 2026-12-30

## Context

Members scan a book or a shampoo for fun, and the app offered to add it to the catalog. Adrien asked for a joke that depends on the product, never sexist, racist or hurtful. He chose the crossed out product over a receipt and over a word on the camera, and picked the jokes one by one.

A barcode says very little. Only books (978 and 979) and the press (977) have a start of their own. For anything else, it names the maker, not the product.

## Decision

**The app recognizes a few products by the start of their code, with a list of makers written by hand in `features/scan/otherProduct.ts`.**

- The list only speaks when the catalog does not know the code. A beer of the catalog, a pack and an oddity are never mocked.
- A maker enters the list when its start was read on at least two of its products, on public pages of shops. Never from Open Food Facts, see [0020](0020-no-open-food-facts-data.md).
- The list can be wrong, so "Si, c'est une bière" opens the usual entry of a new beer. A book and a magazine do not have it: their start leaves no doubt.
- A code that the list does not know keeps the usual entry. Most of them are beers to add, and a joke would be wrong.
- The makers of energy drinks stay out of the list: their cans are oddities, see [0064](0064-members-add-the-cans.md).
- The phone does it alone. The API still answers `unknownCode`, and keeps nothing about it.

## Alternatives ruled out

- **A database of products**: the open one is ruled out by its license, and the others cost money for a joke.
- **Asking the member what the product is**: one more question, and the surprise is gone.

## Consequences

- Most products of a supermarket still open the entry of a new beer. A new maker is one line in the list.
- A maker that starts to brew leaves the list. Until then, its beers take one more touch.

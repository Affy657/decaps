# "Foam and caps" mockup

The rules are in [ART-DIRECTION.md](../../ART-DIRECTION.md).

- `rules.webp` sums up the rules on one board.
- `01-arrival.webp` to `10-ideas.webp` show the screens of the navigable mockup, one contact sheet per page.
- `00-foam.webp` shows the foam after a scan, step by step.

Every beer is invented: names, labels, barcodes and figures. The photos are 3D renders made for the mockup, so nothing comes from Open Food Facts, see [decision 0020](../../adr/0020-no-open-food-facts-data.md).

`sources` only keeps the outlines: `lib4.py`, `foam.py` and `s0.py`, with the two files they import. The scripts of the screens are gone, so these files are read, not run. Only `foam.py` stands alone: each function returns the inside of an SVG.

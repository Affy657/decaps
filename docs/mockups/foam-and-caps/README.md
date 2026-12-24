# "Foam and caps" mockup

The rules are in [ART-DIRECTION.md](../../ART-DIRECTION.md).

The contact sheets were removed on 2026-12-24, because their beer photos came from Open Food Facts, see [decision 0020](../../adr/0020-no-open-food-facts-data.md). New ones are being drawn with invented beers.

`sources` only keeps the outlines: `lib4.py`, `foam.py` and `s0.py`, with the two files they import. The scripts of the screens and their beer list are gone, so these files are read, not run.

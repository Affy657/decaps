---
name: photo-batch
description: Prepare a batch of beer photos and entries for the Décaps' catalogue - cut out, straighten, correct, then submit a contact sheet to Adrien. Use when Adrien provides beer photos or asks to process the queue of new beers.
---

# Prepare a batch of photos

**This runs on Adrien's computer**, where the photos, the cutout model and past scripts are. An online session does not see the `data/` folder, which Git ignores.

The commands that download the queue and publish the result do not exist yet. They come with step 4 of the plan. Until then, a batch starts from a folder of photos and ends with a folder of results.

## 1. Sort

1. Look at each photo and match it with a beer and a format. Read the label and the barcode, never guess: a doubt goes on the list for Adrien.
2. Compare with the catalogue to find duplicates. A new format is not a new beer.
3. Keep the best source for each beer: whole, facing forward, sharp, evenly lit.
4. Set aside anything that comes from Open Food Facts or the web. Only our photos and those of members are allowed.

## 2. Cut out

1. Use BiRefNet lite, a free model that runs on the computer, in about 22 seconds per photo. The scripts of the validated trial are in `data/essai-photos-2026-12-23`.
2. Straighten the beer and correct the light. Do not repaint the label or change its colors.
3. Check the edges at full size, on a light and on a dark background. A finger on the beer damages the edge: rebuild it with a convex hull or a vertical copy, otherwise ask for a new photo.

## 3. Export

- WebP with a transparent background, in two sizes: 320 px high for the list, 960 px for the entry. Both together weigh about 95 KB.
- Keep the original, untouched, to be able to redo the photo.

## 4. Submit

1. Make one contact sheet with every beer on its color, its name and its format.
2. List apart the doubts, the possible duplicates and the photos to take again.
3. **Nothing is published before Adrien has approved the sheet.** A refused photo is redone or dropped.

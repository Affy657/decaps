# Décaps': the art direction

> "Foam and caps", approved by Adrien on 2026-12-23 with the full mockup: "absolutely everything is worth keeping".

- **Mockup**: [online canvas](https://claude.ai/artifact/5ZpGLjLFhgGCCZb4V1RyKc), 96 screens. It is the reference for the screens.
- **Images**: the contact sheets are being redrawn with invented beers, see [mockups/foam-and-caps](mockups/foam-and-caps).
- **Exact outlines** (crimped edge, foam, icons): `mockups/foam-and-caps/sources`, mainly `lib4.py`, `foam.py` and `s0.py`.
- **Navigable mockup**: [clickable prototype](https://claude.ai/artifact/QBsk8vRQ9qbtBGmqYxTxKx), every screen linked and animated, in light and dark. It adds seven screens to the canvas, listed under [Screens added after the canvas](#screens-added-after-the-canvas).

## The idea

The screen is a glass of beer. The foam carries the title, the beer carries the collection, the cap signs the app.

## Colors

| Role | Value |
|---|---|
| Beer, background of the screens | gradient from `#FFCB24` to `#FFB400` |
| Amber beer, background of the beer page | gradient from `#FFB02E` to `#F2851A` |
| Yellow of the buttons and figures | `#FFC414` |
| Foam | `#FFF7E3`, shadow `#F6DDA6` |
| Cap, text, main button | `#2E1207` |
| Heart, delete, error | `#D92B1E` |
| Blonde beers | `#FFD23F` |
| Amber beers | `#F28A1E` |
| White beers | `#FFF1CC` |
| Red beers | `#C9281E` |
| Brown beers | `#5A2A14` |
| Black beers | `#1A0A04` |
| Approved, kept, one of the profile colors | `#1F7A55` |

Never pink or blue as a background.

### Dark theme

The beer becomes a stout and the foam turns beige. Bottles, white cards, stickers and beer type colors stay the same.

| Role | Light | Dark |
|---|---|---|
| Screen background | the beer gradients above | gradient from `#45200F` to `#1C0A04` |
| Foam | `#FFF7E3` | `#EBCF9C` |
| Foam shading | `#F6DDA6`, `#FFE3A1` | `#D3AE72`, `#D6B277` |
| Line under the foam | `#E98F00` | `#160703` |
| Text laid on the beer | `#2E1207` | `#FFE9C2` |
| Text on foam, on a card or on yellow | `#2E1207` | `#2E1207` |
| Destructive link laid on the beer | `#7E130C` | `#FFA595` |
| Main button laid on the beer | `#2E1207`, text `#FFC414` | `#FFC414`, text `#2E1207` |
| Main button on foam | `#2E1207`, text `#FFC414` | unchanged |
| Bottom bar | `#FFFFFF`, text `#2E1207` | `#3A1A0C`, text `#FFE9C2` |
| Scan capsule in the bottom bar | `#2E1207`, icon `#FFC414` | `#FFC414`, icon `#2E1207` |
| Rays behind a big moment | `#FFD84F` | `#5A2C16` |
| Progress track | `#D98A00` | `#6B3A20` |
| Loading shapes | `#FFE27D`, `#FFD75E` | `#6B3A20`, `#7A4526` |
| Shadows | `rgb(120 52 0)` | `rgb(8 2 0)` |

The camera picture itself is never tinted.

## Lettering

- **Titan One**: titles, figures, buttons.
- **Rubik**: everything else, never below 14 px.
- The big title of a highlight has a white outline and a shadow, like a sticker.

## The building blocks

- **Crimped frame**: the same for every beer. A cut-out photo sits on the color of the beer. A member's photo that is not retouched yet fills the frame. Since 2026-12-23, we cut out all the catalog photos ourselves.
- **Cap**: round and crimped. It carries a figure, a letter or an icon, never the photo of the beer.
- **Foam band**: at the top for the title, at the bottom for the detail or a question.
- **Foam in tight bubbles**: only after a scan or a level gained. Soft shapes are to be avoided, they look like "sauce".
- **Buttons**: 5 px white outline and 3 px hard shadow. Brown for the main action, white for the other, red to delete.
- **Touch target**: 44 px at least.

## Motion

- **After a scan**, about 2 seconds: the cap shakes, pops, the foam swells, the beer sticks on, the cap falls back and becomes "47e bière".
- **Loading**: the frames fill with beer.
- **Reduced motion**: if the phone asks for it, the screen arrives finished.

## Straight or tilted

Lists are always straight. Only one thing tilts per screen, by 8 degrees at most. The scan and "New beer" are the exception: their stickers tilt as in the mockup.

## To avoid

Cute little drawings, blue or pink background, a page made only of caps, text that encourages drinking.

## Screen choices approved with the mockup

- **Beer page**: the rating comes first as long as the beer is not rated. After that, friends come first.
- **Rating**: a star is worth one, tapping it again is worth a half, "Retirer" clears it.
- **Deletion**: a sheet lists the formats, with "Supprimer toute la bière" at the bottom.
- **Leaderboard**: stacks of caps in the colors of the beers.
- **"Taper le code"** replaces "Saisir le code". It accepts 8 or 13 digits.
- **After a scan**, the main button is "Voir ma collection", never "Scanner une autre bière", so as not to encourage one beer after another.
- **The 18+ checkbox** is empty at the start.
- **A format is preselected** only if it is already known.
- **If a deletion lowers the level**, the app says so.

## From the drawing to the code

The outlines of the mockup are Python functions, in `mockups/foam-and-caps/sources`.

| Building block | Where its outline is | In the code |
|---|---|---|
| Colors, shadows, outlines | `lib4.py` | `tokens.css`, a single `light-dark()` per role |
| Titan One and Rubik | header of `lib4.py` | `@fontsource`, hosted with the app |
| Crimped frame | `crownrect` and `frame` in `lib4.py` | `CrimpedFrame` |
| Cap | `crown` and `cap` in `lib4.py` | `Cap`, base of the badges and counters |
| Foam band | `foam` and `foamup` in `lib4.py` | `FoamEdge` |
| Foam in bubbles | `foam.py` | `FoamCollar`, behind a beer just scanned |
| Format icons | "Quel format ?" in the navigable mockup | `FormatIcon`, one drawing for each of the 19 formats |
| App icon | "Icône de l'appli" in the navigable mockup | `icon.svg` in `apps/web/public`. The PNG files are drawn from it. The maskable one and the one for iPhone have square corners, because the phone rounds them itself |
| Buttons, fields, sheet, stars | `cta`, `field`, `sheet` | `Button`, `Field`, `Sheet`, `StarRating` |

## What was rejected along the way

Useful so that we do not come back to it.

- A **serious or abstract** art direction, and one that was **too tame**: "too boring, too basic".
- **Drawn beers**: they do not look like the real ones.
- A **tilted or messy** collection: it stays straight and tidy.
- **Caps instead of photos**: you can no longer recognize the beers.
- A **soft foam** behind the beer: it looks like "sauce".

## Screens added after the canvas

Drawn on 2026-12-24 in the navigable mockup, with the same building blocks. Waiting for approval.

| Screen | What it does |
|---|---|
| Settings, language | A row shows the current language. A sheet offers the phone's language (default), French and English |
| Settings, in English | Shows how the screen holds in the second language |
| A member's additions (admin) | Opened from the name on "Corriger la fiche". Lists their entries: to review, approved or rejected |
| Block additions (admin) | A confirmation sheet, then a banner and an unblock button. Blocking only prevents creating new entries |
| Additions blocked (member) | What a blocked member sees on an unknown code. Known beers still scan |

"Du jamais vu" now reads “Elle n'était pas au catalogue, merci ! Elle rejoint ta collection, et on vérifie sa fiche.”, because an entry is reviewed before everyone sees it.

## What the mockup lacks

Noted on 2026-12-23 by comparing the screens with the data model. Nothing blocking, to be designed when the stage concerned comes.

| Gap | Default choice |
|---|---|
| The profile has 5 color caps, without the black beers | Add a sixth cap |
| The screens count the level in formats ("encore 5 formats") | "Encore 40 XP", and "+10 XP" after a scan |
| No screen shows who follows me | A counter and a list, modeled on the followed members |
| The activity feed does not single out a discovery | A special cap on the beer |
| "Mettre ma photo" on the beer page | To be removed, we manage the photos ourselves |
| The "Analyse", "C'est laquelle ?", "Photo non reconnue" and "Limite de photos" screens assume an AI in the app | To be removed. "Vérifie la fiche" only keeps the name and the format |
| "Lien envoyé" and "Lien expiré" | A field to type the 6-digit code |
| Nothing for the private beta | A message on the home screen |
| The photo of an unknown beer frames the label | Frame the whole beer, so that it can be cut out |
| A member cannot suggest a change on a beer page | A "Proposer un changement" button |
| The admin cannot change the photo of a beer page | A button on "Corriger la fiche" |
| The admin cannot say that a code belongs to a pack, nor detach it from a beer | A list of the codes on "Corriger la fiche" |
| "Pas la bonne ?" leads nowhere on the admin side | A "Codes contestés" section on "À vérifier" |

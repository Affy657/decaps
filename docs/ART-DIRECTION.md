# Décaps': the art direction

> "Foam and caps", approved by Adrien on 2026-12-23 with the full mockup: "absolutely everything is worth keeping".

- **Reference**: the [navigable mockup](https://claude.ai/artifact/QBsk8vRQ9qbtBGmqYxTxKx), every screen linked and animated, in light and dark. Its foam, its heart and its invented beers replace those of the canvas.
- **First drawing**: the [online canvas](https://claude.ai/artifact/5ZpGLjLFhgGCCZb4V1RyKc), 96 screens. Its foam, its heart and its beer photos are out of date.
- **Images**: one contact sheet per page in [mockups/foam-and-caps](mockups/foam-and-caps).
- **Exact outlines** (crimped edge, foam, icons): `mockups/foam-and-caps/sources`, mainly `lib4.py`, `foam.py` and `s0.py`.
- **Screens drawn since the canvas**: listed under [Screens added after the canvas](#screens-added-after-the-canvas).

## The idea

The screen is a glass of beer. The foam carries the title, the beer carries the collection, the cap signs the app.

![The rules of the art direction](mockups/foam-and-caps/rules.webp)

## Colors

| Role | Value |
|---|---|
| Beer, background of the screens | gradient from `#FFCB24` to `#FFB400` |
| Amber beer, background of the beer page | gradient from `#FFB02E` to `#F2851A` |
| Yellow of the buttons and figures | `#FFC414` |
| Foam | `#FFF7E3`, shadow `#F6DDA6` |
| Cap, main button, chosen filter | `#74300F` |
| Text, shape of a beer without a photo | `#2E1207` |
| Heart, delete, error | `#D92B1E` |
| Blonde beers | `#FFD23F` |
| Amber beers | `#F28A1E` |
| White beers | `#FFF1CC` |
| Red beers | `#C9281E` |
| Brown beers | `#5A2A14` |
| Black beers | `#1A0A04` |
| Approved, kept, one of the profile colors | `#1F7A55` |

Never pink or blue as a background. Blue has one meaning: the flask of the admin, `#1F6FD6`, which is only there to test and never shows on the site online.

### Dark theme

The beer becomes a stout and the foam turns beige. White cards, tiles and buttons turn cream, so that nothing dazzles in a dark bar. Adrien chose the cream on 2026-12-30, over brown cards and over the white. Bottles, outlines, stickers and beer type colors stay the same, and so does the Google button, whose white belongs to the brand.

| Role | Light | Dark |
|---|---|---|
| Screen background | the beer gradients above | gradient from `#45200F` to `#1C0A04` |
| Foam | `#FFF7E3` | `#EBCF9C` |
| Foam shading | `#F6DDA6`, `#FFE3A1` | `#D3AE72`, `#D6B277` |
| Line under the foam | `#E98F00` | `#160703` |
| Cards, tiles, fields, white buttons | `#FFFFFF` | `#FFE9C2` |
| Text laid on the beer | `#2E1207` | `#FFE9C2` |
| Text on foam, on a card or on yellow | `#2E1207` | `#2E1207` |
| Destructive link laid on the beer | `#7E130C` | `#FFA595` |
| Main button laid on the beer | `#74300F`, text `#FFC414` | `#FFC414`, text `#2E1207` |
| Main button on foam | `#74300F`, text `#FFC414` | unchanged |
| Bottom bar | `#FFFFFF`, text `#2E1207` | `#3A1A0C`, text `#FFE9C2` |
| Scan capsule in the bottom bar | `#74300F`, icon `#FFC414` | `#FFC414`, icon `#2E1207` |
| Current page in the bottom bar | Behind its icon, a pill in the colors of the scan capsule | The same |
| Rays behind a big moment | `#FFD84F` | `#5A2C16` |
| Progress track | `#D98A00` | `#6B3A20` |
| Loading shapes | `#FFE27D`, `#FFD75E` | `#6B3A20`, `#7A4526` |
| Shadows | `rgb(120 52 0)` | `rgb(8 2 0)` |

The camera picture itself is never tinted.

## Lettering

- **Titan One**: titles, figures, buttons.
- **Rubik**: everything else, never below 14 px. The labels of the bottom bar are the exception: they shrink to 11 px on the narrowest phones, where five of them share the width. A word of ten letters or more that is too wide for its place is cut with a hyphen, between two syllables.
- The big title of a highlight has a white outline and a shadow, like a sticker.

## The building blocks

- **Crimped frame**: the same for every beer. A cut-out photo sits on the color of the beer. A member's photo that is not retouched yet fills the frame. Since 2026-12-23, we cut out all the catalog photos ourselves.
- **Beer without a photo**: the silhouette of its format in brown glass or in metal, with a white outline like a sticker, and a plain label in the color of the beer with one or two initials. It says which beer, which color and which format, and never imitates the label of a brand. Chosen by Adrien on 2026-12-30 over a cap with initials and over the whole name.
- **Beer that nobody found yet**: the dashed outline of a bottle with a big question mark, in a frame that is only a veil. Its page keeps the name and the brewery, and lists what is still a mystery: photo, color, style and strength, each in a dashed box with its question mark. Chosen by Adrien on 2026-12-30, see [decision 0074](adr/0074-a-beer-written-ahead-is-found-by-its-first-scan.md).
- **Beer in several formats**: frames of the same color stacked behind the photo, straight, one for a second format and two beyond. The number of formats is on a yellow badge at the top left in the grid, and beside an icon, a bottle and a can, in the list. A beer in a single format shows neither. Chosen by Adrien on 2026-12-28 over the outlines of the other formats behind the photo and over a badge alone.
- **Cap**: round, with 21 softly pointed teeth like a real one. It carries a figure, a letter or an icon, never the photo of the beer.
- **Logo**: the same cap, large in its frame, with a lighter disc and a big "D'" tilted by 8 degrees. Chosen by Adrien on 2026-12-28 over a cap in place of the apostrophe, over a "D" drawn as a mug, and over the previous small cap with thin teeth, which blurred at the size of a phone icon. The same day, Adrien chose the brown of a beer bottle, `#74300F`, for the logo, the caps and the buttons, over a bottle green and over the near black brown, which stays for the text.
- **Heart**: a red heart with a white outline, a sticker of its own, never merged with the rating. In the grid, at the bottom left of the photo, 34 px, opposite the rating, tilted a little. In the list, just before the rating, 30 px, straight. A beer without a heart leaves the place empty.
- **Foam**: one drawing for the whole app, bulging on top and almost flat underneath, without beads or drips. See [The foam](#the-foam).
- **Buttons**: 5 px white outline and 3 px hard shadow. Brown for the main action, white for the other, red to delete. A quiet action is a small white pill with the same shadow and no outline, never an underlined text.
- **Touch target**: 44 px at least.

## The foam

Redrawn on 2026-12-24 after Adrien found the previous one upside down on some screens, and its beads unlike foam. He approved the new one the same day.

| Shape | Where | How it is drawn |
|---|---|---|
| Band | At the top, under the title | Flat cream, with a slow wave of about 3 px as its lower edge |
| Panel | At the bottom, for the detail or a question | Cream with a row of bumps on top, 13 to 31 px in radius |
| Collar | After a scan, behind the beer and settling on it | Four rows of round puffs, 16 to 37 px in radius, each with its own edge, rising in the middle, with beads of gas. It runs down in drips over the beer. Drawn again on 2026-12-30, because Adrien wanted it closer to real beer |
| Bank | On the home screen, in front of the beers | The same three rows, across the full width |
| Spill | On the error page, running out of a tilted bottle | The same three rows, along a slope |
| Filling | In a frame, while loading | Small bumps on top of the beer that rises |
| Overflow | In your collection, when the page is pulled down too hard | The three rows of the bank, one after the other, up to a full screen of cream, then down again |

- The bumps always point up. The underside never carries any, only the drips of the collar.
- Two neighboring bumps never have the same radius, otherwise the row looks like a scalloped border.
- The three rows go from the darkest at the back to the lightest in front: the shading, a mix of both, then the foam.
- A thin line, the "line under the foam" of the colors, separates the foam from the beer.
- The random draw has a fixed seed, so a screen always shows the same foam.

## Motion

- **A new beer**, as soon as it is read, about 2 seconds: the cap shakes, pops, foam sprays and swells, the beer sticks on, the cap falls back and becomes "47e bière".
- **A level gained**: the big cap slaps down on its card. As it lands, a burst of caps flies out of it, and four small caps come out from behind it, then settle in front. When the level gives a new ring, the badge of the member falls in its place, with the ring on.
- **An album completed**: a burst of caps flies out of the very words "Album complete!", then falls off the bottom. On a small phone, the page first scrolls just enough to show them.
- **A beer that you already have, a new format**: the round cap and the format tag fall from the top of the screen, turning.
- **A bubble that is touched** bursts into six drops, and rises again from the bottom later. The finger may land next to it, since the bubbles are small. A bubble hidden by the page, or under a button, is left alone.
- **The envelope** of the sign-in code shakes, and its seal rattles.
- **Under the finger**: buttons, chips and choices sink, then spring back. The stars fill one after the other on a tap, and grow under a finger that slides. A heart bursts into short rays. Two glasses lean and clink under the new beer of a friend.
- **A panel** slides up with its foam and slides down when it closes, while the page lights up again.
- **From a screen to the next**: a page slides in from the right and leaves the same way, a tab fades in while its mark slides along the bar, the scan rises from the bottom. The photo of a beer grows from its tile into its page, and shrinks back. A swipe that the phone already animates is left alone.
- **A number that went up counts up**, in less than a second: the XP earned, the beers, the level, the rank. It starts from the number that the member saw last, and stays still when nothing changed.
- **What you gathered arrives in turn**: the bars of the leaderboard fill one after the other, and the beers unfolded in the activity pop one by one.
- **Loading**: the frames fill with beer.
- **Reduced motion**: if the phone asks for it, the screen arrives finished.

## Sound and touch

Both live in `shared/feedback`. The settings turn off each one on its own, on this device only.

| Moment | Sound | Vibration |
|---|---|---|
| The cap shakes, pops, then falls back | "pschitt", then a clink | three small ones, a strong one, then a medium one |
| A new format, or the rating of a beer already there | clink when the cap lands | medium |
| A level gained, an album completed, the cap of what is new | "pschitt" | two, the second stronger |
| A bubble that bursts | none | one tiny |
| The envelope that shakes | none | small |
| A code read by the camera | none | one long |
| A rating, a flavor, a filter, an answer, a key, a switch, a favorite beer, the color of a badge | none | one tiny |
| A heart, a glass raised to a friend, a friend followed, a link copied | none | two, the second stronger |
| Something removed | none | medium |
| A pack, a wrong code, a fifth favorite, an error | none | two equal ones |

- **Only the cap makes a sound.** The rest is felt, so that the app stays discreet in a bar.
- **A button that only opens a page does not vibrate**: when everything vibrates, nothing is noticed.
- **The sounds are computed**, not recorded: no file to load, and no license.
- **On an iPhone**, a site cannot vibrate, so the setting is hidden there. The sounds follow its silent switch.

## Straight or tilted

Lists are always straight. Only one thing tilts per screen, by 8 degrees at most. The scan and "New beer" are the exception: their stickers tilt as in the mockup.

## To avoid

Cute little drawings, blue or pink background, except the test flask of the admin, a page made only of caps, text that encourages drinking.

## Screen choices approved with the mockup

- **Beer page**: one format in large with its name, then your rating, your friends and the beer. See its [new drawing](#screens-added-after-the-canvas).
- **Rating**: the finger slides along the stars by halves, and the cap with the figure follows above it. A tap is worth a whole star, tapping it again a half less. Sliding before the first star clears it, like "Retirer ma note". Chosen by Adrien on 2026-12-25 over buttons for more and less.
- **Taste**: one row under the stars opens a sheet, with five caps per flavor. Touching the same cap again clears the flavor. The average of the members is five bars with their figure, on the page of the beer.
- **Deletion**: a sheet lists the formats, with "Supprimer toute la bière" at the bottom.
- **Leaderboard**: one row for each member, with a bar in the colors of their beers. Drawn again on 2026-12-30, see below.
- **"Taper le code"** replaces "Saisir le code". It accepts 8 or 13 digits.
- **After a scan**, one single page, asked by Adrien on 2026-12-29 and again on 2026-12-30: the celebration plays as soon as the beer is read, with the stars, the heart, the taste and the XP. "Ajouter la bière", or "Ajouter le format", saves it all and opens the page of the beer. Nothing is added before that button. It stays at the bottom of a small phone, over what scrolls.
- **The celebration**: the cap lands and pops, the foam rises, the XP counts up. It plays once, on arrival, and nothing plays again after the press. A level gained is a card above the opinion. A limit or a lost network answers on that page, keeps the opinion, and the beer shakes its head.
- **The order of that screen**, chosen by Adrien on 2026-12-30: a large beer, its name, the opinion, the XP, then everything about the friends in one card, with who had sent it. One white card gives the gains between dotted lines, the level with its bar and the series that move on.
- **A scanned beer has two buttons on one row**, "Scanner" and the main one, wider. The corrections, "Pas la bonne ?" and "Changer le format", wait behind the three dots next to its name, with "Voir la bière" when the main button is another one.
- **The page of the beer follows an addition**, asked by Adrien on 2026-12-28 so as to see at once what the friends think of the beer. "Scanner" stays the small button, so as not to encourage one beer after another. Going back from the page does not open the camera again.
- **The 18+ checkbox** is empty at the start.
- **A format is preselected** only if it is already known.
- **If a deletion lowers the level**, the app says so.

## From the drawing to the code

The outlines of the mockup are Python functions, in `mockups/foam-and-caps/sources`.

| Building block | Where its outline is | In the code |
|---|---|---|
| Colors, shadows, outlines | `lib4.py` | `tokens.css`, a single `light-dark()` per role |
| Titan One and Rubik | header of `lib4.py` | `@fontsource`, hosted with the app |
| Crimped frame | `crownrect` and `frame` in `lib4.py` | `CrimpedFrame`, square for a highlight, portrait in a list. It also draws an empty place and the loader |
| Cap | `crown` and `cap` in `lib4.py`, with the teeth of the logo since 2026-12-28 | `Cap`, base of the badges and counters |
| Foam band | `band` in `foam.py` | `FoamBand`, above a list |
| Foam panel | `panel` in `foam.py` | `FoamEdge`, the bumps on top of a detail or a sheet |
| Foam collar | None, drawn by `collarShapes.ts` | `FoamCollar`, behind a beer just scanned |
| Foam bank and spill | `bank` and `spill` in `foam.py` | `FoamBank` draws the bank. The spill is new, one exported drawing |
| Foam that fills a frame | `filling` in `foam.py` | `CrimpedFrame` with the `filling` look |
| Heart | `heart` in `common.py`, with a thick white outline | `Heart`, a sticker next to the rating cap |
| Format icons | "Quel format ?" in the navigable mockup | `FormatIcon`, one drawing for each format |
| App icon | None, it replaces the one of the navigable mockup | `icon.svg` in `apps/web/public`. The PNG files and `preview.jpg` are drawn from it. The maskable one and the one for iPhone have square corners, because the phone rounds them itself. The cap of the maskable one is 12% smaller, so that a round mask never cuts it |
| Buttons, fields, sheet, stars | `cta`, `field`, `sheet` | `Button`, `Field`, `Sheet`, `StarRating`, `RatingInput` |

## What was rejected along the way

Useful so that we do not come back to it.

- A **serious or abstract** art direction, and one that was **too tame**: "too boring, too basic".
- **Drawn beers** with a label: they do not look like the real ones.
- A **tilted or messy** collection: it stays straight and tidy.
- **Caps instead of photos**: you can no longer recognize the beers.
- A **soft foam** behind the beer: it looks like "sauce".
- A **foam made of tight beads**: it does not look like foam.
- A **heart merged with the rating** in a red cap: it looks odd, two separate stickers read better.

## Screens added after the canvas

Drawn on 2026-12-24 in the navigable mockup, with the same building blocks. Approved by Adrien the same day.

| Screen | What it does |
|---|---|
| Settings, three groups | "L'appli" for what changes the app on this phone, "Ton compte" for what concerns the member, "À propos" for the rest. Signing out and deleting the account are two small buttons under them (2026-12-30) |
| Settings, language | A row shows the current language. A sheet offers the phone's language (default), French and English |
| Settings, in English | Shows how the screen holds in the second language |
| A member's additions (admin) | Opened from the name on "Corriger la fiche". Lists their entries: to review, approved or rejected |
| Block additions (admin) | A confirmation sheet, then a banner and an unblock button. Blocking only prevents creating new entries |
| Additions blocked (member) | What a blocked member sees on an unknown code. Known beers still scan |

"Du jamais vu" now reads “Elle n'était pas au catalogue, merci ! Elle rejoint ta collection, et on vérifie sa fiche.”, because an entry is reviewed before everyone sees it. It also greets the first member who adds a beer that the catalog already had, without these words: the page is already checked, and one line of the gains says "Personne ne l’avait".

Thirteen more were built without a drawing, from the blocks of the other screens.

| Screen | What it does |
|---|---|
| The camera, before it opens | A barcode between the corners that aim, so that a new member sees what to scan before saying yes. The picture takes all the room that the words leave |
| The empty pages | One object for each page, in the words of its title: a wanted poster for the wishes, a counter bell for the notifications, two coasters for the news and an empty crate for a series that is gone |
| The sheet of a Hors-série | The can, its facts and its stars. "Retirer la canette" is a small button under them, since it is rarely used, and it still asks before removing |
| The home | Google first, white with the outline of the main button, then the code by email as a small button, and the passkey behind them. A phone that knows a passkey puts it first, in the color of the main button. Chosen by Adrien on 2026-12-30 over two equal buttons side by side |
| The welcome tour | Four pages between the new profile and the app: scan, albums, friends, levels. A picture made of real components on the beer, a title, one sentence and four dots on the foam. "Suivant", a swipe or the back button of the phone turn the page, and "Passer" is always there. The page that waited opens at the end, then the offer of a passkey. Only a new member sees it. Chosen by Adrien on 2026-12-30 over bubbles on the real screens and a card of first steps |
| What is new, under a cap | Over the page where the app opens, when the bell has something new. "Ça a bougé !" and a large cap that wobbles, with the number of new things. A tap squeezes it, it flies off in a burst of caps, and the foam rises with the XP that counts up, then the level that fills. Three approvals and two friends at most, the rest in one line. "Je prends !" closes it. Chosen by Adrien on 2026-12-31 over the XP on the whole screen and a receipt |
| "Pas la bonne ?" | Opened after a scan. Asks which beer it is, with the names of the catalog. A known beer takes its place in the collection at once |
| "Nouvelle bière" | Opened by the scan of a beer that is not in the collection. Takes the rating, the heart and the taste, and celebrates it with its XP. "Ajouter la bière" saves it all and opens its page. The ratings of the friends come below. When nobody picked the format of the code, "Quel format ?" is asked above the stars |
| "Nouveau format" | The same, for a beer that the member has in another format, shown behind. "Déjà en canette 50 cl", under its facts, says which one, and the rating already given can change. The same button adds the format |
| "Ceci n'est pas une bière" | Opened by the scan of an energy drink. The large tilted can of a scanned beer, with a red cap and a lightning bolt, the stars and the heart. Chosen by Adrien on 2026-12-29 over a can in a golden frame |
| The crossed out product | Opened by the scan of a book, a shampoo or another product that is not a beer. Its drawing, in the ink, yellow and white of the stickers, falls on the beer, then a red cap with a cross lands on it. A title and one short joke on the foam. "Si, c'est une bière" opens the entry of a new beer. Chosen by Adrien on 2026-12-30 over a receipt and a word on the camera |
| "Bloquer" | A sheet opened from the profile of a member, next to the report. Says what the block changes, then asks |
| "Membres bloqués" | Opened from the settings. Each blocked member with "Débloquer", and the search field of the long lists |
| "Quel format ?" | The kind of container, then one white tile for each volume with the drawing of its format, the larger the taller. The chosen one takes the color of the main button. "Autres" shows the rare volumes, and a last row asks for the shape when a volume has several. Chosen by Adrien on 2026-12-30 over a shelf that scrolls sideways |
| "Proposer un changement" | Opened from the menu of a beer page. Asks what is wrong, then the right value |
| A brewery | Opened from the bottom of a beer page. How many of its beers are yours, with a bar and the total of our catalog, then those beers as in the collection. On the foam: the place, the year and the story |

The admin is the only part laid out for a computer too, asked by Adrien on 2026-12-28. From 1024 px, a menu on the left names each kind of work with its count, the lists use the width, and a page keeps the photo beside the form. A phone keeps one column, without the menu.

**"Bières à trouver" closes the board of the admin**: the beers that we wrote ahead and that nobody scanned yet, under the breweries to complete. Its count is on a white cap, and bare in the menu, because nothing there waits for the admin. Red stays for what does. Chosen by Adrien on 2026-12-31 among three drawings, over a button of the catalog and over two tabs in "Bières à compléter".

"Mon profil" was drawn again on 2026-12-30. Adrien chose it among three drawings, because the figures come first. It replaces the one of 2026-12-25. The sign-up date closes the page, so that the top stays light.

| From top to bottom | What it does |
|---|---|
| The badge or the photo, half on the foam | Opens the changes of the profile. The sharing and the settings are on each side |
| Who you follow and who follows you | Two white pills with their count. The count and its word stay on one line, and the text shrinks when they would not. Each one opens its list |
| The level, on one card | The level on the left, the XP left before the next one on the right, and under them a bar as wide as the card. Adrien asked on 2026-12-30 for a bar that shows at first sight, and chose this one among three. The card opens its details: the member's cap with the XP, the path of the six rings in two rows, those earned, the next one and the others, then what gives how much, then the first times, with the XP of each and the colors and the styles still to find |
| The figures, on one card | Beers, formats, albums and Hors-série, in one row, each with its picture above its count. Each one opens what it counts: the collection, the sheet of the formats, the albums, the cans. The albums are the completed ones, never out of a total, since the total keeps moving. Their picture is a wooden crate, empty until a first album is complete, then with three bottles. Adrien asked for another one on 2026-12-31, because the first looked like a virtual reality headset. The average rating left the row on 2026-12-30: it opened nothing to collect. "Envies" is in the bottom bar, see [0068](adr/0068-pages-by-section.md) |
| The tools, on one card | Four buttons: the blood alcohol level, the price of a unit, the facts about alcohol, and a friend who is unwell, in red. They stay there without a beer and without the network, because prevention must not be searched for. Adrien took them out of the settings on 2026-12-30 and chose this place among three |
| The favorites | The first one in large, the three others in a column, with their names beside them |
| The beers, in piles of caps | One pile for each color, the tallest first, 10 caps at most. A pile opens the collection on its color, and a color still missing is a ghost. The piles stand still: Adrien took their fall away on 2026-12-25 |

The profile of another member was drawn again on 2026-12-30. Adrien chose it among three drawings, because it reads like your own. It replaces the one of 2026-12-28, which faced the figures of both members.

| From top to bottom | What it does |
|---|---|
| The badge or the photo, half on the foam | The way back and the three dots are on each side. The dots hold what is rare: report and block |
| "Suivre", or "Dans tes amis" once followed | The big button becomes a small white pill, and a tap on it stops following |
| The figures, on one card | The same row as on your profile, and each one opens theirs: their collection, the sheet of their formats, their albums and their cans, see [0078](adr/0078-every-collection-of-a-member-is-open.md). Their level only shows on the ring of their badge |
| "95 % d'accord", on its own card | How much your ratings agree. Its button says how it is counted |
| Their favorites | The first one in large, as on your profile. A single favorite has its name beside it |
| "En commun", on the foam | The beer that divides you the most, then three others with both ratings. "Tout voir" opens the whole list when there are more |
| Their beers, in piles of caps | The same piles as on your profile, standing still. A pile opens their collection on its color, "Tout voir" opens it whole |

A member without a beer only shows the badge, the button to follow and "Pas encore de bière". Without a beer in common, the agreement and "En commun" leave the page.

The comparison had a page of its own until 2026-12-28, which repeated this one. Adrien asked for a single page. Its former address opens the profile.

The beer page was drawn again on 2026-12-30. Adrien chose it among three drawings, because the ratings of the friends show without a touch. It replaces the one of 2026-12-25.

| From top to bottom | What it does |
|---|---|
| The beer in large, tilted, with its name, its color, its style, its strength and its date beside it | Shows one format at a time. Below, one chip for each format changes the one that is shown, in a row that scrolls sideways. A single format is written there. The information button beside them opens one sheet for all the formats. Adrien chose the sheet over a page on 2026-12-30 |
| The heart, the sending and the menu | The menu holds the actions that are rare: share, suggest a change, remove the rating, remove the beer |
| "Ta note" | The stars and the taste. The cap with the figure only shows under a finger that slides |
| "Il manque son degré et sa photo" | One line. It asks at once when a single thing is missing, else it opens the list. Left out on a complete page |
| "La bière" | One card: the average taste once three members noted the beer, the units of alcohol, the formats found, the color, the style and the strength, the story, then the brewery, in three lines at most, and its country. A taste, the color, the style and the strength each open a sheet that tells what it is and where it comes from. What nobody knows is left out |
| "2 amis l'ont aussi" | Last on the page, since Adrien asked on 2026-12-30 for the beer before the others. One card: a cap for each friend with their rating as a medal, who raised a glass, then the average rating, the hearts and the owners of all the members. The hearts are left out while fewer than three members have the beer, since they would tell who gave them. The title is "Tous les membres" when no friend has the beer |

**A white pill is always something to touch.** What only informs is plain text.

A beer that you do not have opens the same page without the heart, the rating and the menu that changes it. "J'aimerais la goûter", with a bookmark, stands above the link to the scan. Once touched, it becomes the white button "Dans ta liste d'envies", and a second tap takes the beer out.

A link opens the same page without an account. It only keeps the beer, the totals and the average taste of all the members, with a button that opens the app.

The pages were put back in order on 2026-12-29, with the same look, see [0068](adr/0068-pages-by-section.md). "Amis" and "Séries", called "Albums" since then, had a row of names under their title until 2026-12-30, when Adrien took both away: what a page shows leads to the next one.

"Amis" was drawn again on 2026-12-30. Adrien asked for a ranking of the whole world and for one clear place to find who follows whom, and chose each page among several drawings.

| Page | What it holds |
|---|---|
| "Amis" | Two white tiles above the activity: your rank among your friends, and in the world. Each one opens its own page |
| "Classement entre amis" and "Classement mondial" | Two pages, since Adrien asked on 2026-12-30 for one behind each tile. Your badge and your rank on one card, next to a brown pill that names the statistic. It opens "Classer par", a sheet with the eight statistics and your rank in each: Adrien chose it on 2026-12-30 over a page of tiles and a page of podiums. Then one card of rows. A row holds the rank, the badge, the name, a bar in the colors of the beers and their number. For another statistic, the bar is plain amber. Yours is on yellow. A long ranking shows the first five, or the first three then you between your neighbors, and a white pill unfolds it. Without a friend, the first page only invites them |
| "Tes potes" | Opened by the two counts of the profile, "abonnements" and "abonnés", which stay at the top of the page to go from one to the other. The members stand in rows on a white card, and "Suivre" only shows next to someone you do not follow. "Ne plus suivre" is on their profile |

The activity was drawn again on 2026-12-30, and Adrien chose among three drawings.

| On a card of the activity | What it does |
|---|---|
| The first line | The badge of the friend, what they did, and the day. It opens their profile |
| One line for each beer | Its small photo, its name, "Du jamais vu" for a discovery, the cap of the rating, and the button to raise a glass, with the number of people who did. Four beers at most, then "Voir les 3 autres" |
| A beer sent or tasted | The same card, with one beer: the word of the friend, or both ratings side by side, yours on the white cap |

The wish list was built on 2026-12-29 without a drawing. It shows its beers in the same frames as the collection, three in a row on a phone. Adrien wants nothing more above the beers of the collection, which already gives a lot of its screen to its buttons.

The suggestions of the search fields were drawn on 2026-12-30: a list under the field, pills, and the word completed inside the field. Adrien asked for text only, so that typing the start of a brand leads to all its beers. A suggestion filters the page, it does not open a beer, and says nothing more than a name.

The series were drawn on 2026-12-29 in three directions. On 2026-12-30, Adrien chose among three drawings to put them on shelves, larger than in the drawing. The same day, he chose "Albums" as their name in the app, over "Quêtes" and "Caisses". The drawings stay the same. On 2026-12-31, he compared the crate with three pictures of an album, then with three other crates, and kept it as it is.

| Screen | What it does |
|---|---|
| Series | One shelf for each category, that slides sideways, eight crates at most, those already started first. The name of a shelf opens the whole category. Next to it, a green check and the number of crates that the member completed, and nothing before the first one. No total is shown anywhere, because the catalog keeps growing. Below, one shelf for the wish list, one for the breweries and one for their map. Two buttons next to the title lead to the map and to the wish list |
| A crate | The beers of a series stand behind a plank that gives the title and the count. A missing beer is the pale dashed outline of its format, never a photo. Eight beers at most stand in a crate, in the same share as the whole series. The plank is white as long as nothing is found, brown once started, and yellow with a green check when it is complete |
| A category | All its crates, with the search, which looks in every category, and the order |
| A series | The count and its bar on a white card, then the beers in the frames of the collection, in the order of the series. A missing one is a pale frame with the dashed outline, and a bookmark when it is on the wish list. The foam below says why these beers go together |
| A new beer, after a scan | In the card of the XP, one row for each series that moves on, three at most |

The breweries were drawn on 2026-12-30 in three directions, and Adrien chose the wall.

| Screen | What it does |
|---|---|
| Breweries | A wall of square beer mats, three in a row on a phone, with the name below. The breweries found first, then those still to find, pale. A brown cap on the corner counts the beers that the member has. Two buttons next to the title: the map and the search |
| A beer mat | The logo of the brewery on white, in both themes, or gray and pale when it is to find. Without a logo, brown with yellow initials and a white edge, like a cap, with a thin dashed seam. Pale foam with dark initials when the brewery is to find |
| The page of a brewery | Its beer mat, with its town and its year next to it, then the beers of the member, then the story on the foam |
| Map | The same map as before, on its own page |

"Repères" was built on 2026-12-25 without a drawing, from the same blocks. It opens from the profile. The red button of the profile opens it on the sheet of the friend who is unwell, so that the call is two touches away.

| From top to bottom | What it does |
|---|---|
| A friend who is unwell | Alone on top, because it is the only one that cannot wait. Its sheet opens on the calls: 15 as the main button, 112 as a pill |
| The facts about alcohol, one row each | The legal limits to drive, new license included, the unit of alcohol, how the level goes down, the limits for your health and the helpline. The row gives the key figure, and opens a sheet with the rest, its figures in tiles |
| The sources | A pill for each official site in the sheet, and the day when the figures were checked at the bottom of the page |

The figures live in the texts, their sources and the date of the check in `features/tools/alcoholFacts.ts`. Change the date only after reading the sources again.

"Prix d'une unité d'alcool" was built on 2026-12-28, also without a drawing. The result comes first and stays in sight, or says what is missing. Under it, on one white card: a beer of the collection or none, the amount, the strength and the price. "Comparer" turns them into a line under the card and empties the fields for the next beer. A line gives the beer, its amount, its strength and its price, with the price of a unit on the right, so that they compare at a glance. The last twenty stay on the phone, the last one added first, ten in sight. The page never sorts them, points at the cheapest one or rewards it, because nothing encourages drinking.

"Taux d'alcoolémie" was built the same day, from the same blocks.

| From top to bottom | What it does |
|---|---|
| The estimate, that stays in sight while the page scrolls | It says what is missing, then a range in g/L, never one figure and never zero. Above 3 g/L it stops counting, so that there is no figure to beat, and the card of a friend who is unwell comes right under it, with its calls |
| The warning, always there, on the same card | Never drive after drinking, even when the estimate is low. No color, no limit and no countdown says that someone can drive again |
| The weight, then what the member drank | Twenty beers at most, with their photo and their time. A sheet adds one: which beer, then how much and when |
| The information button, next to the title | A sheet with the formula, the pages of the Inserm and of the Sécurité routière, and what the phone keeps |

Both calculators choose a beer in the same sheet: a search beyond twelve beers, "Pas dans ma collection" to write one by hand, then one row for each format with its photo, the last one added first. The last five beers chosen, or typed by hand once added, come back on top under "Récentes", which a button erases. They have no date and no count. They make room for the search, and a collection of five rows or fewer is not repeated there.

The low end takes 0.6 liter per kilo and 0.15 g/L an hour, the high end 0.5 and 0.10. The weight is the only fact asked about the body.

The cap game was built on 2026-12-28 from a mockup that Adrien played. On 2026-12-30 he played three new versions, kept the one where a color is asked for, and chose the queue at the top over a column on the side.

| Where | What it does |
|---|---|
| "Pas de réseau" | The red cap wobbles now and then. A touch on it, or on "Jouer en attendant", makes it fall, then the game opens |
| The settings, next to "À propos" | A small smiling cap leans at the first two touches and falls at the third. Nothing says what it does |
| The game | Nothing falls before the first touch, then "Rejouer" starts at once. The finger slides anywhere, and the top of the pile goes a little further than it does. The foam takes the bottom quarter of the screen, with the arrow that shows where to slide, so that the hand rests under the pile and never hides it. The bottom only bends behind. The wanted cap is still caught just past the top when the pile slides under it. A dashed line shows the height of the record, and "Record !" jumps up when the pile goes past it. The game stops when the member leaves the app, and waits for a touch. Caps fall in rows of two, then three after six rows, faster and faster. One of each row is the wanted one, and missing it takes one of the three hearts. So does catching another one, which bounces off with "Pas celle-là". A caught cap splashes foam and clinks, on a rising note |
| The queue of the game | A foam strip under the title shows the cap to catch, large, then the next three. It slides by one at each row, so that every cap is seen for as long as the others. The same color never comes twice in a row. Each color has a mark of its own, on the strip and on the falling caps: a dot, a ring, a square and a star. Nobody needs to tell the colors apart |

## What the mockup lacks

Noted on 2026-12-23 by comparing the screens with the data model. Nothing blocking, to be designed when the stage concerned comes.

| Gap | Default choice |
|---|---|
| The screens count the level in formats ("encore 5 formats") | "Encore 40 XP", and "+10 XP" after a scan. A first time adds one line for each gain, "Ta première noire +5 XP", above the total |
| "Mettre ma photo" on the beer page | To be removed, we manage the photos ourselves |
| The "Analyse", "C'est laquelle ?", "Photo non reconnue" and "Limite de photos" screens assume an AI in the app | To be removed. "Vérifie la fiche" only keeps the name and the format |
| "Lien envoyé" and "Lien expiré" | A field to type the 6-digit code |
| Nothing for the private beta | A message on the home screen |
| The photo of an unknown beer frames the label | Frame the whole beer, so that it can be cut out |
| The admin cannot change the photo of a beer page | A button on "Corriger la fiche" |
| The admin cannot say that a code belongs to a pack, nor detach it from a beer | A list of the codes on "Corriger la fiche" |
| "Pas la bonne ?" leads nowhere on the admin side | A "Codes contestés" section on "À faire" |
| A member cannot write to the admin | "Envoyer un retour" in the settings with its form, and a "Retours des membres" section on "À faire" |

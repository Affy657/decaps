# The design system

What exists in the code, and when to use it. The intent is in the [art direction](ART-DIRECTION.md), the reasons in [decision 0010](adr/0010-design-system-in-the-code.md).

- **See them all**: `/design`, in development only, with every component in light and dark. It follows the language of the browser.
- **Tokens**: `apps/web/src/styles/tokens.css`. A screen uses the roles (`--color-*`), never the primitives (`--p-*`).
- **Sizes**: a text is in `rem`, so it follows the text size of the phone. What is drawn, such as a gap, a cap or a photo, is in `--phone-rem`, which hardly grows. Android gives its text size through the `text-scale` tag of `index.html`, iPhone through `shared/textSize.ts`, up to twice the usual size.
- **Components**: `apps/web/src/shared/components`. A screen assembles them and does not restyle them.
- **Icons**: an icon of `lucide-react` has the size of `--icon-size` and never shrinks, without any class. A style sheet only names an icon to give it another size.
- **Shared styles**: what several components do in the same way has one class, in `apps/web/src/styles`. A component adds it to its own class with `clsx`, and never sets the same properties again, because nothing says which of the two sheets the browser reads last.

  | Class | Use |
  |---|---|
  | `textStyles.clamped` | a name that stops after `--name-lines` |
  | `textStyles.unseen` | a text only for screen readers |
  | `surfaceStyles.raised` | a white surface with its hard shadow and its focus, when `Card` does not fit |
  | `layoutStyles.fillingColumn` | the content of a page, down to the bottom of the screen |
  | `layoutStyles.pageOnFoam`, `layoutStyles.foamToBottom` | a page with a header, a scene, then foam down to the bottom |
  | `layoutStyles.stackOfCards` | cards one below the other, as in the settings |
  | `layoutStyles.beerTiles` | a grid of beers |

- **Surfaces**: what sits on foam or on a card carries `data-surface="light"`, so that its accents stay brown in the dark theme. `Card`, `Sheet` and `MessageScreen` already do.

## Add or change a component

1. Look for one below. Prefer a variant to a new component.
2. Show it in `apps/web/src/app/design`, in its own `Specimen`, in all its states and with a long text.
3. Describe it here, under a heading that carries its exact name.
4. Take its reference screenshots with `pnpm run test:design --update-snapshots`, and look at each picture that changed before you commit it.

## What the checks refuse

| Check | Command | Refuses |
|---|---|---|
| Presence | `pnpm run check:architecture` | a shared component that a screen uses and that is missing from `/design` or from this page |
| Values | `pnpm run check:architecture` | a color or a size written by hand in a style sheet |
| Contrast | `pnpm run test:e2e contrast` | a text under 4.5 to 1, or under 3 to 1 when it is large, in light or dark. A text that no pixel shows is refused too |
| Keyboard and screen reader | `pnpm run test:e2e accessibility` | a control without a name, without a visible focus, or covered by a fixed bar when the keyboard reaches it |
| Look | `pnpm run test:design` | more than 20 different pixels compared with the pictures of `e2e/design-screenshots`, and a picture whose component is gone |

- **The contrast is measured on the pixels**, behind the letters themselves. That covers the gradients, the photos and the caps, which the usual tools skip.
- **It covers** `/design`, the home screen, the collection as cards and as a list, its sorting sheet, a beer page, the waiting page and the unknown address. The camera, "New beer" and the other sheets are not measured: look at them in the app.
- **The reference screenshots come from the Docker image of the CI**, so they are the same on every computer. The Android ones are in French, the iPhone ones in English. Each component is photographed alone, so a change only moves its own picture.
- On Windows, the container of the browsers stays up after a run. `docker compose -f compose.browser.yaml down` stops it, and has to be run after an update of Playwright.
- A screenshot shows a finished animation. The movement itself is judged in the app.

## Scenery

### StickerTitle

The title of a big moment, tilted, with its white outline. Sizes `lg` and `md`. It is the `h1` of the screen and can take the focus. One per screen, never in a list.

### Rays

This drawing and the five below are hidden from screen readers. The rays and the bubbles fill the parent, behind a big moment or a message. `moving` turns them, except when the phone asks for less motion.

### Bubbles

The bubbles alone, on a beer without rays, as on the beer page. `behindPage` keeps them in place while the page scrolls. A bubble in sight bursts when it is touched, on every screen that shows them.

### CapBurst

Caps that burst out of a precise spot, then fall off the screen, for an album completed or a level gained. It starts from the middle of its parent, which needs `position: relative`, and leaves the page once it is over. `--burst-at` delays it, and `onAnimationStart` tells when to play its sound. Never on the profile, and nothing moves when the phone asks for less motion.

### FoamCollar

The foam that rises behind a beer just scanned: rows of puffs with beads of gas, running down in drips. Its height follows the scene, which needs `container-type: size`.

### FoamBand

The flat foam at the top of a list, under its title.

### FoamBank

The tall foam that covers the bottom of a scene, as on the home screen. The panel follows right below, as with `FoamEdge`.

### FoamEdge

The bumps on top of a foam panel. The panel follows right below, in `--color-foam`. Both are in the same grid, so that the panel covers the underside of the bumps.

### FoamPanel

A foam panel with its bumps, down to the bottom of the screen: the second half of a profile. It sets `data-surface="light"` itself.

### AimFrame

The yellow corners that say where to aim, over the image of the camera. It darkens everything around it, so its parent hides what overflows. It is for a barcode: the photo of a beer has its own outline, `BeerOutline` in `features/identify`, in the shape of a can or a bottle. `sweeping` moves the reading line. `look="drawn"` leaves the camera out: the corners alone, in the accent color, around something drawn on the beer. `--aim-width` and `--aim-ratio` give the frame the shape of what it aims at.

## Beers

`BeerFrame`, in `features/beers`, picks the photo of a beer. Without any, it shows `BeerSilhouette`: the shape of the can, the bottle or the keg, in brown glass or in metal, with a label tinted in the color of the beer and the first letters of the two main words of the name. `closureShapes` draws what closes it: a crimped crown, a swing top with its wire, a grooved screw cap or the tap of a keg, always inside the white outline. The cap of the app stays for a beer whose format is not known. A list uses it rather than `CrimpedFrame`. `formatCount` stacks a frame behind for each other format of the beer, two at most: the number is written beside.

`BeerForm`, in the same folder, is the page of a question about a beer: the title, the beer on the beer color, the fields on the foam and the button at the bottom.

### Cap

A round cap for a figure, a word or an icon, never the photo of a beer. `photo` fills it with the photo of a member and `tier` rings it, both through `Badge`.

| Tone | Use |
|---|---|
| `brown` | default |
| `red` | an error |
| `open` | something not chosen or not done yet, such as a beer to rate |
| `accent` | the scan button of the bottom bar, yellow in the dark theme |

`--cap-size` and `--cap-font-size` change its size, `--cap-shadow-drop` the height of its shadow, and `--cap-shadow-opacity: 0` removes it. The text has to stay short, two words at most.

### CrimpedFrame

The frame of a beer. `portrait` in a list. `square` for a big moment without a cut-out photo: with one, the photo stands on its own, without a frame.

| Look | Use |
|---|---|
| `photo` | default. With `cutOut`, the photo stands whole on the color of the beer, blonde when it is unknown. Without, the photo fills the frame |
| `filling` | loading, the frame fills with beer |
| `ghost`, `strongGhost` | an empty place, and the first one to fill |

`framesBehind` stacks one or two frames of the same color behind it. They rise above the frame by a tenth of its height, so what sits above leaves that room. `muted` turns a photo gray. What sits inside the frame needs `position: relative`, otherwise the frame covers it. The photo has no alternative text: the name of the beer is written next to it.

### HardShadow

The hard shadow of what is drawn in an `<svg>`: the same shape again, behind the drawing, filled with `currentcolor` and moved down by `--shadow-drop`. The element around it needs `position: relative`. It replaces `filter: drop-shadow()`, which an iPhone computes again with its processor each time the page scrolls. A box keeps `box-shadow`, which costs nothing.

### FormatIcon

The drawing of a format. Cans, crown caps, swing tops, aluminum, plastic, the growler and kegs each have their own, and the size follows the volume. Always next to its name, because it is hidden from screen readers.

`FormatPicker`, in `features/beers`, chooses a format in two or three questions: the container, the volume, then the shape when the volume has several. It starts with the usual volumes, and takes the ordinary shape until the member picks another. `staged` draws the chosen format large above the questions, for a page of its own.

## Actions

Every target is at least 44 px. The focus shows as a thick ring. A component with its own `box-shadow` sets `--shadow-focus` again under `:focus-visible`, otherwise its shadow hides the ring.

### Button

An action on the current screen.

| Variant | Use |
|---|---|
| `primary` | the main action, one per screen |
| `secondary` | the other choice |
| `ghost` | a quiet action or exit: a small white pill, as wide as its text |
| `danger` | erases something, always after a question |
| `ghostDanger` | the quiet way to that question, the same pill with a red text |

An action is never an underlined text: `underlinedActions.spec.ts` refuses it. Only a link inside a sentence is underlined. On a white `Card`, the pill takes the color of the foam. `--button-gutter` and `--button-font-size` make it fit a narrow place.

`loading` says the button is busy: it stays pressed and ignores `onClick`, but keeps the focus. It does not stop a form from being sent. `fullWidth` at the bottom of a screen or a sheet. A long text takes two lines.

### ButtonLink

The same look as a main or `secondary` button, for going to another address. A link opens a page, a button acts. `variant="ghost"` makes it the quiet exit next to a main button. `ariaLabel` completes a text too short to be clear alone. `reloadDocument` leaves the app, as for the sign-in of Google.

### Chip

A choice among a few, that stays visible once made. `selected` is announced as a pressed button and draws a check. `beerColor` adds a dot and `icon` a small drawing, such as the heart of the liked beers. Both leave their place to the check. On the beer of the dark theme, a chip is dark: only the selected one is bright. The text stays on one line: a row of chips wraps or scrolls.

### ChipLink

A fact that leads to everything that shares it, with the look of a `Chip`. `beerColor` adds the same dot. On the page of a beer that you have, its color and its style open your collection on them.

### GhostChip

The place of a `Chip` that is still missing, such as a format to find on the page of a beer: a dashed outline, with the text in the color of what is behind. It opens nothing, so it is announced as a picture, and `ariaLabel` says that it is missing.

### LightButton

The lamp of the phone, in the corner of a camera. It shows nothing when the phone has no lamp.

### IconButton

An action that an icon is enough to understand. `ariaLabel` is required. `pressed` makes it a switch, for the heart, and short rays burst around it when it turns on, never when the screen arrives. `count` writes a number on its edge and fills the button, such as the filters at work in the collection.

| Variant | Use |
|---|---|
| `plain` | on a card |
| `raised` | on the beer or on the foam |
| `highlighted` | the way out of a sheet, or a filter that is on |
| `danger` | removes one item of a list |
| `test` | the blue flask that only the admin sees, to test a case. Never for a member, and never on the site online |

### IconDisc

A round brown disc that holds an icon, in front of the name of a tile or of a row: the tools of the profile and the statistics of a leaderboard. `isUrgent` turns it red. It is a drawing: the name next to it says what it means.

### WithInfo

A small "i" after a title, for those who want to know more. It opens an `InfoSheet` that carries the name of what it explains, over the page or over the sheet around it, which stays open. `Sheet` and `PageHeader` take it through `info`. Without it, the screen must still be clear: an error, a confirmation or a consequence that cannot be undone is never hidden there.

## Input

### Field

The label, the control and its help. It gives the control its identifier, its link to the help and its invalid state. An error replaces the hint, in red with an icon and in words: the color alone is not enough. The control keeps 16 px, otherwise Safari zooms in.

### SearchField

A round field with a magnifier, that searches as you type. `focused` opens the keyboard when it appears: use it right after a tap, never on the way back to a screen. `close` adds the cross, and the Escape key does the same.

`names` are what the list can show. The field then shows `SuggestedTexts` under it. The field of the members has none, because its results are already names.

The list that it filters says how many items are left with `ResultCount`, from `shared`: nothing shows, a screen reader hears it.

### SuggestedTexts

Up to five texts that go on with what is typed, each with its number of results, and the typed part in bold. First what several names share, such as a brand, then whole names. A suggestion writes itself in the field and never opens anything. `suggestTexts`, from `shared`, chooses them.

### SelectField

One answer in a long list, such as the brewery of a beer. The phone opens its own picker, so the list can hold hundreds of names, and a name too long for the field ends with an ellipsis. `noneLabel` names the empty answer, and without it there is always one, such as the order of the collection. For a few answers, use `Chip` or `ChoiceCard`, which show them all.

### ChoiceCard

One answer among a few, on a white card, with a cap on the right that is checked once chosen. Cards with the same `group` answer the same question: put them in a `fieldset` with a name. `icon` helps to tell the answers apart.

### CoveringRadio

The invisible radio button that covers a drawn answer: the whole answer takes the touch, and the keyboard and the screen reader keep a real radio button. The label around it is `position: relative`, draws the chosen state and the focus. Every drawn answer uses it, such as `ChoiceCard` and `LevelScale`.

### Toggle

A setting that is on or off, at the end of its row. A cap rolls along the track. It applies at once, without a button to confirm.

### StarRating

The picture of a rating from half a star to five, read aloud as text. No rating is said as such, never as zero.

### RatingInput

The same stars, to give a rating. The finger slides along them by half stars, and a cap above it shows the figure that the finger would hide. Sliding before the first star removes the rating. A tap still gives a whole star, and a second tap on the same star takes a half off. Nothing is saved before the finger lifts, and a page that scrolls instead gives the rating back. For a keyboard or a screen reader it is a slider, where zero removes the rating.

### LevelScale

A level from one to five, in caps, for one named thing such as a flavor. Touching the level that is already chosen clears it, and so does the space bar. For a keyboard or a screen reader it is a group of radio buttons. When the name and the five caps do not fit on one line, the caps go below.

## Content

### Card

A white panel for details. `as` picks the right tag, such as `li` in a list. Its text is always dark, in both themes.

### Badge

The cap of a member: their initial, on the color that they picked. Empty while the username is not typed yet. Screen readers skip it, so the username is written next to it. `photo` takes the place of the initial, which comes back when the photo does not load. `tier` puts a ring around the face, from copper to brewer. Hop leaves and barley ears stick out by a sixth of the cap on each side, so leave room for them.

### MemberBadge

The `Badge` of a member as the API gives them, photo and tier included. Lists and profiles use it. `Badge` stays for a username or a color that is still being chosen.

### ProgressBar

A share that is known, such as the level. `ratio` goes from 0 to 1, and `ariaLabel` says of what. `ariaValueText` replaces the percentage read aloud when the share means something else, such as 3.4 out of 5. `from` is the share that it had before: the bar starts there instead of empty.

### CountingNumber

A number that counts up fast, then slows down. It keeps the width of the number it reaches, and a screen reader only hears that one. `--count-at` delays it, for a number that appears later.

### RisingNumber

A `CountingNumber` for what grows from one visit to the next, such as the beers or the rank. It remembers on the phone the last number shown under a `name`, and counts only when it went up, or when a rank got closer to the first one. For the member's own numbers, never for those of somebody else.

### QrCode

A link that a phone reads from the screen: the modules in brown on the yellow of the app, caps in the three eyes and the cap of the app in the middle. It keeps the same colors in both themes, because a reader needs dark on light. `ariaLabel` says where it leads. A shorter link makes bigger modules, easier to read from afar. Offer the same link in another way next to it, for someone on this phone.

### Spinner

A wait with an unknown end, under a second or two. A list that loads fills its frames instead, with the `filling` look, inside `Ghosts`.

### Ghosts

The shape of a page that is on its way. It holds the ghosts of the page, hidden from screen readers, and tells them that it loads. With `fillsScreen`, it stretches to the bottom of the screen, for a page that ends with foam. A ghost borrows the styles of the element that it stands for, so that nothing moves when the content lands: `e2e/loading.spec.ts` measures it. A light crosses each shape, and stays away when the phone asks for less motion.

### GhostLine

A line of text on its way. It is as high as a line of the text around it, so put it inside the element that will hold the words. `length` goes from `short` to `full`.

### GhostBadge

The badge of a member, or a rating, on its way. It takes the size of the `Cap` around it, from `--cap-size`, and glows instead of shining, because a light does not follow the crimps.

### GhostButton

A button on its way: `wide` like `Button`, `round` like `IconButton`, or `chip` like `Chip`. `--button-height` changes the height of the first, `--ghost-chip-width` and `--ghost-chip-height` the shape of the last, for a toggle or a search field.

## Screens

### PageHeader

The title of a page, on its band of foam. Its buttons touch the top of the screen, under the bar of the phone, which has the same color, and so do those of the profile, of a beer and of a member. A button that floats over the camera or a scene keeps `--space-1` above it. `start` holds the back arrow, next to a smaller title, and the children are the actions on the right. A title too long shrinks until its longest word fits on a line and the whole title in about five, thanks to `fittingWords`. `detail` says one more thing after the title, smaller, such as the formats next to the beers: both shrink to hold on one line, thanks to `fittingOnOneLine`, and `detail` goes under the title only when they would be too small to read. `info` adds the "i" of `WithInfo` after the title.

### Sheet

A question or a few settings, above the current screen. It is a real modal window: the page behind does not move, Escape and a tap outside close it, the title takes the focus, then the button that opened it gets it back. A long title shrinks, then stops after three lines. The main action goes into `footer`, which stays visible when the content scrolls. When it closes, it slides away with its last words, out of reach of a finger and of a screen reader. `onClosed` runs once it has slid away and given the focus back, for a screen that wants the focus elsewhere. `info` adds the "i" of `WithInfo` after the title.

### InfoSheet

A sheet that only explains: paragraphs, and an `h3` for each part when there are several. Nothing to choose, so no main action. The "i" of `WithInfo` opens it, and so does a word that a member can touch, such as the color of a beer.

### MissingFrame

The picture of a page or a member that does not exist: an empty frame with a question mark, on a `MessageScreen`.

### MessageScreen

A whole screen for one message: an error, a permission, a page that does not exist. A picture on the beer, the words and the actions on the foam. `tone="error"` has the message read aloud at once. Without a `description`, the foam only takes the room of the title and the actions, and the picture gets the rest. `--screen-foam-height` changes the least height of the foam, so that several screens in a row keep the same one.

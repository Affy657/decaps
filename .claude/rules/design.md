---
paths:
  - 'apps/web/src/**/*.css'
  - 'apps/web/src/**/*.tsx'
---

# Design

The intent is in `docs/ART-DIRECTION.md`. Each component, its variants and its checks are in `docs/design-system.md`. The version that Adrien chose is the reference for a screen that is not built yet, see the mockup step of the `dev-feature` skill. Once a component exists, the code is.

## Components

- **Look in `shared/components` before writing a component.** Reuse it, else add a variant, and only then create one.
- Every shared component appears on `/design`, in all its states, in light and dark, with a long text, and in `docs/design-system.md`.
- An intended change of look updates the reference screenshots in the same pull request: `pnpm run test:design --update-snapshots`, then look at each changed picture.
- A screen assembles components. It does not restyle them.
- **Look in `apps/web/src/styles` before repeating a block of CSS.** A name that stops after a few lines, a text only read aloud, a raised surface or the column of a page already have their class, listed under "Shared styles" in `docs/design-system.md`. Add it with `clsx`, never with `composes`, which writes the whole file again in every sheet. A `lucide-react` icon already has its size.
- A component holds a text 40% longer than the French one.

## Limits

Everything that grows has a limit, chosen for its place when the screen is written: the longest text, the largest number, the longest list. Later, the fault is found by a member.

- **A text that a member types** has a `maxLength`, the same as the limit of the API.
- **A name in a list** stops after `--name-lines`, with `textStyles.clamped`. The page of its own shows it whole, smaller when it is long, with `fittingWords`.
- **A number** shrinks to its place: `fittingWords` in a column, `fittingInCap` in a cap. Five figures fit.
- **A list inside a page** shows its first items, then "Voir les N autres", with `useFoldedList`. A row that scrolls sideways shows a few items, then "Tout voir" opens a sheet.
- **A list that is the page** gets a search beyond twelve items, with `SearchedList`, which keeps it in the address. People who can still be chosen come first. When it can hold hundreds of items, each one is a `NearbyItem`: its text is always there, so the search of the browser and the screen reader find it, but its badge and its caps are drawn only near the screen. A list that nobody comes back to in the middle can be drawn in steps instead, with `useListInSteps`, as the wish list and the catalog of the admin.
- **A sentence with names** gives two of them, then "et N autres", with `someNames`.
- A list never stops without a word: the button that shows the rest is always there.

`e2e/extremes.ts` and `e2e/adminExtremes.ts` hold the longest names, the largest numbers and the longest lists. A new screen, sheet or field joins them, and `phoneSizes.spec.ts` checks that it fits. `accessibility.spec.ts` opens the member ones again with the text twice as large.

## Styles

- **No literal value in CSS modules**: everything goes through `apps/web/src/styles/tokens.css`. Only 1px and 2px strokes are allowed.
- A token that nothing defines is refused by `check:architecture`: the browser would ignore it without a word.
- **Text grows with the text size of the phone, drawings do not.** A `--font-size-*` is in `rem`. A gap, a cap, a photo or a bar is in `--phone-rem`, which hardly grows, so the words get the room. A word written on a cap takes a `--font-size-cap-*`.
- **Two levels of colors**: `--p-*` primitives never leave `tokens.css`, modules use the roles (`--color-*`).
- A role is declared once, with `light-dark()`. The theme follows the phone, unless the member chooses one in the settings.
- **An element with its own `color-scheme` carries `data-own-scheme`**, as the viewfinder of the scan does. Without it, its colors are right on the development server and wrong once built, see [0084](../../docs/adr/0084-open-on-the-phones-stuck-on-ios-16.md).
- **The oldest phone runs iOS 16.4.** Look for the first Safari of a new property. A drawing shrinks with `scale`, never `zoom`. A `fieldset` is a flex column, never a grid, which writes its `legend` one word per line there.
- `:hover` lives inside `@media (hover: hover)`.

## Phone

- A touch target is at least `--tap-target-min`.
- An input keeps `--font-size-input`, otherwise Safari zooms in.
- An animation has a version for `prefers-reduced-motion`, where the screen arrives finished.
- **What moves inside a drawing moves with `transform`, on its own `<svg>`.** Chromium hands neither `translate`, `rotate` nor `scale` on an SVG element to the graphics chip, nor what moves inside an `<svg>` that has a shadow: it paints the whole drawing again at each frame, and a slow phone skips frames. `PileOfCaps` shows the way.
- **A shadow or an effect that repeats in a list is never a `filter`.** An iPhone computes it with its processor at each scroll: a collection of 400 beers took ten times longer to draw. A drawing takes `HardShadow`, a box takes `box-shadow`.
- Fixed elements respect `--safe-top` and `--safe-bottom`, and `--safe-left` or `--safe-right` in a corner, for a phone held sideways.
- **The bar of the phone above the app continues the screen.** A surface that can touch the top of the screen, other than the beer background, carries `foamAtTop`, `amberAtTop` or `cameraAtTop` as its `ref`, from `shared/topOfScreen.ts`. Its colors are those of the tokens, and `phoneBars.spec.ts` compares them with the page.
- **The bar of the phone below the app has one color, for both themes.** Android reads it in `theme_color` of the manifest, never in the page. It is the white of `--color-bar` in the light theme, so the two change together.
- What stays fixed or sticky keeps its room on `:root` with `scroll-padding`, as `BottomBar.module.css` does. Otherwise the keyboard reaches controls hidden behind it.

## Never

- Lists are straight. One element per screen may tilt, by 8 degrees at most. The scan and "New beer" follow the tilted stickers of the mockup.
- No pink or blue background, except the test flask of the admin. Blue says "this is only a test", so nothing else takes it.
- No drawn beers in place of photos, no text drawn inside an image.
- Nothing encourages drinking. After an addition, the page of the beer opens, never the camera.

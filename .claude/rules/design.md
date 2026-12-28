---
paths:
  - 'apps/web/src/**/*.css'
  - 'apps/web/src/**/*.tsx'
---

# Design

The intent is in `docs/ART-DIRECTION.md`. Each component, its variants and its checks are in `docs/design-system.md`. The mockup is the reference for a screen that is not built yet. Once a component exists, the code is.

## Components

- **Look in `shared/components` before writing a component.** Reuse it, else add a variant, and only then create one.
- Every shared component appears on `/design`, in all its states, in light and dark, with a long text, and in `docs/design-system.md`.
- An intended change of look updates the reference screenshots in the same pull request: `pnpm run test:design --update-snapshots`, then look at each changed picture.
- A screen assembles components. It does not restyle them.
- A component holds a text 40% longer than the French one.

## Styles

- **No literal value in CSS modules**: everything goes through `apps/web/src/styles/tokens.css`. Only 1px and 2px strokes are allowed.
- A token that nothing defines is refused by `check:architecture`: the browser would ignore it without a word.
- **Two levels of colors**: `--p-*` primitives never leave `tokens.css`, modules use the roles (`--color-*`).
- A role is declared once, with `light-dark()`. The theme follows the phone, unless the member chooses one in the settings.
- `:hover` lives inside `@media (hover: hover)`.

## Phone

- A touch target is at least `--tap-target-min`.
- An input keeps `--font-size-input`, otherwise Safari zooms in.
- An animation has a version for `prefers-reduced-motion`, where the screen arrives finished.
- Fixed elements respect `--safe-top` and `--safe-bottom`.

## Never

- Lists are straight. One element per screen may tilt, by 8 degrees at most. The scan and "New beer" follow the tilted stickers of the mockup.
- No pink or blue background, except the test flask of the admin. Blue says "this is only a test", so nothing else takes it.
- No drawn beers in place of photos, no text drawn inside an image.
- Nothing encourages drinking. After an addition, the main action is seeing the collection, not scanning again.

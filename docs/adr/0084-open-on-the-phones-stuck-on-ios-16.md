# 0084 Open on the phones stuck on iOS 16

- Status: Accepted
- Date: 2026-12-30

## Context

The app asked for iOS 17.5 and Chrome 123, because the colors are written with `light-dark()`. An iPhone 8 or an iPhone X stops at iOS 16, so its owner could not join the beta at all.

The build already rewrites `light-dark()` for older browsers. All the screens were opened in the engines of Safari 16.4, 17.0, 17.4 and 18.2, taken from old images of Playwright. One call blocked the app before iOS 17.4, `AbortSignal.any`, and a few styles were drawn wrong.

## Decision

**The app opens from iOS 16.4 and Chrome 111**, which is also the target of the Vite build.

- `public/opening.js` asks for `color-mix()` and the `lh` unit, which arrived with these versions. An older phone still gets `old-phone.html`.
- A newer function of the browser gets a version of our own when it is a few lines, such as `eitherSignal`, or stays an extra that the app does without.
- **What the build rewrites for `light-dark()` is computed where the color is declared.** An element with its own `color-scheme` therefore carries `data-own-scheme`, so that `tokens.css` declares the colors on it again. The development server does not rewrite anything and never shows the fault: `build.spec.ts` does.
- `check:architecture` refuses `zoom`, which the older engines ignore on a computed length.

## Alternatives ruled out

- **Going lower than 16.4**: Vite would have to rewrite much more, and a phone that runs iOS 16 can take 16.4 or later.
- **Staying at 17.5**: simpler, but it turns away friends whose phone works well.

## Consequences

- The engines of the CI are recent, so a style or a function newer than 2023 is not caught by itself. It is checked against its first Safari before it is used.
- An old engine on Linux is not an iPhone: the camera, the keyboard and the notch are only judged on a real one.

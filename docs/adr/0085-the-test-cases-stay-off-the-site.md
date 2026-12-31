# 0085 The test cases stay off the site online

- Status: Accepted
- Date: 2026-12-31

## Context

The blue flask of [0034](0034-simulated-cases.md) let Adrien try the rare screens on his own phone, against the site online. It was to be deleted before version 1.0.0. The beta opens, the site is no longer the place to try things, and Adrien asked to take the flask out of the app while keeping its code: for the app started on a computer, and for a test site if there is one some day.

## Decision

- **The flask is left out of a production build**, for the admin too. `SimulationButton` only loads it when the mode of Vite is not `production`, so neither its code nor its cases reach a phone. `build.spec.ts` checks it.
- **It stays everywhere else**: `pnpm dev`, `pnpm run dev:phone`, and a test site, which is a build with a mode of its own, such as `vite build --mode staging`. Nothing else has to be turned on.
- **The cases are still written and tested.** A new state brings its case in the same pull request, and the CI opens them all, as [0034](0034-simulated-cases.md) says. Nothing is deleted before version 1.0.0 any more.

## Alternatives ruled out

- **Deleting the code**: the browser tests of the rare screens go with it, and a test site would start from nothing.
- **A switch in the settings of the admin**: the cases would still be downloaded with the app, and the switch would be one more thing to explain.
- **A variable of its own**: the mode of the build already tells the site online from the others.

## Consequences

- Adrien tries a rare screen on a computer, or on a phone through `pnpm run dev:phone`, not on the site online.
- A real notification can no longer be sent from the site online. Its route stays, for the admin only and behind the second check.
- The names of the cases stay in the files of texts, a few kilobytes that load after the first screen.

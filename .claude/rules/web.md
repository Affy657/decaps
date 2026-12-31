---
paths:
  - 'apps/web/**'
  - 'e2e/**'
  - 'playwright*.config.ts'
---

# Front

## Layers

Three layers in `apps/web/src`, held by `pnpm run check:architecture`:

| Layer | Role | May import |
|---|---|---|
| `app` | routes, general pages, assembly | everything |
| `features` | one feature of the product | `shared`, and the features listed in `FEATURE_EDGES` |
| `shared` | components, domain, API client, texts | `shared` |

What every page is built from, such as `Screen`, `Loaded` or `Problem`, lives in `shared/page`: a feature never reaches into another one for it. An error that only one feature knows extends `WordedError` and says its own text, so that `Problem` knows no feature.

A new dependency between features is declared in `FEATURE_EDGES`, in `scripts/architecture-rules.mjs`. An edge that no file follows any more is refused too, so that the list shows what a feature really leans on.

## Code

- No `any`, no non-null assertion, named exports only.
- No `as` that forces a type outside tests. A type guard proves it, like `isGtin` in `shared/domain/gtin.ts`.
- A component displays. Its logic lives in a hook or a pure function, tested on its own.
- Server data lives in TanStack Query and nowhere else. There is no global store, except the test case that runs, in `shared/simulation`.
- API types come from `shared/api/generated`, never written by hand. After an API change, see the contract section of [api.md](api.md).
- A route is lazy loaded in `app/routes.ts`, except the home and the collection, which open the app.
- The browser only runs our own files and only calls our own address and Sentry, as `Content-Security-Policy` says in `infra/firebase-hosting.json`. The development server does not apply it: a picture in `data:`, an inline script or another address works there and fails online.

## Test cases

In the app started on a computer, the admin sees a blue flask on every screen. It opens the cases of the page it is on, each one a screen that is hard to reach by hand. See [0034](../../docs/adr/0034-simulated-cases.md). A production build leaves the flask out, so the site online never has it, see [0085](../../docs/adr/0085-the-test-cases-stay-off-the-site.md).

- A new state adds its case in `features/simulations`, in the file of its area, with its name in `i18n/pages`. The case gives the path and the answers of the API, typed by the contract. A new kind of answer to a scan does not compile without its case.
- The path of a case says which page shows it, in `choices.ts`. A new page joins `PAGES` there: a test refuses a case whose page is not listed.
- While a case runs, a read without a planned answer goes to the real server and a write never does. Every request goes through `shared/api/send.ts`, and what the phone keeps through `shared/storage.ts`: a `fetch` or a `localStorage` elsewhere would escape the test and change real data. Only `public/opening.js` does without, because it runs before any case can.
- A case plays every step that a member goes through, not only its last screen.
- An invented member or beer comes from the `sample*` files, never from a real one.

## Tests

- A unit test sits next to its file. Query by role and visible name, as a user would.
- A shared component that you add or change has an accessibility test with `vitest-axe`. Some older ones still lack it.
- `build.spec.ts` and `scan.spec.ts` run on the final build, with the headers of the site online. So does `notifications.spec.ts`, on the full Chromium only, because its light version shows no notification. `adminLayout.spec.ts`, `collectionToolbar.spec.ts`, `foundation.spec.ts`, `longLists.spec.ts`, `longTexts.spec.ts`, `phoneBars.spec.ts`, `qrCode.spec.ts`, `reader.spec.ts`, `contrast.spec.ts`, `extremes.spec.ts`, `scanContrast.spec.ts`, `shortScreens.spec.ts` and `removal.spec.ts` run on the development server. So do `accessibility.spec.ts` and `underlinedActions.spec.ts`, on Android only, because both browsers answer the same. `phoneSizes.spec.ts` and `simulations.spec.ts` run there too, on sizes of phone of their own. The first opens the screens with usual data, then with the extremes of `extremes.ts`. The second opens every test case, and fails if one does not fit or if a write leaves the app. The CI opens them on the smallest phone only, your computer on all sizes. `design.spec.ts` compares `/design` with its reference screenshots, in the browsers of a Docker image. `/design` only exists in development.
- `accessibility.spec.ts` opens every screen of `screens.ts` and `admin.ts`. It fails when axe finds a fault, when a control does not show that it has the focus, when a fixed bar covers what the keyboard reaches, or when a text twice as large is cut or makes the page scroll sideways. The names that start with what is seen and add the rest, such as `Postiche, note 4,5 sur 5`, are wanted: a voice command finds them.
- `e2e/journeys` plays a whole path on the final build with the real API, started by `pnpm dev`. Each journey signs up its own members, with new names and new codes, so that it can run next to the others. The other browser tests answer in place of the API: a rule between the app and the API is only proven by a journey.
- A journey takes its `test` from `journey.ts`, which remembers the addresses it reads and its session. At the end, `goingBack.spec.ts` reads them all again on the API of the last published version, started from its tag on the same database, then adds beers there. It fails when going back to that version would break.
- `passkey.spec.ts` creates and uses a real passkey, with the fingerprint reader that Chromium imitates. It opens the app at the address that the API knows, `http://localhost:5183`, because a passkey belongs to an address.
- A computer keeps its database, which limits the sign-in codes: 50 a day in all, and for one address 5 an hour, 30 seconds apart. Beyond, it answers 429. After 30 codes with the invitation, it answers 202 with `membersOnly`, and a new member receives nothing. One run of the journeys asks for 28, one of them for the admin. Emptying the `login_codes` table of the local database starts the count again.
- jsdom has no camera, no layout and no barcode reader. Anything that depends on them is checked in a browser, with the `verify` skill. `reader.spec.ts` gives drawn barcodes to the real reader, and `e2e/camera.ts` shows one to the camera.

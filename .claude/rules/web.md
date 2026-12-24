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

A new dependency between features is declared in `FEATURE_EDGES`, in `scripts/architecture-rules.mjs`.

## Code

- No `any`, no non-null assertion, named exports only.
- No `as` that forces a type outside tests. A type guard proves it, like `isGtin` in `shared/domain/gtin.ts`.
- A component displays. Its logic lives in a hook or a pure function, tested on its own.
- Server data lives in TanStack Query and nowhere else. There is no global store.
- API types come from `shared/api/generated`, never written by hand. After an API change, see the contract section of [api.md](api.md).
- A route is lazy loaded in `app/routes.ts`.

## Tests

- A unit test sits next to its file. Query by role and visible name, as a user would.
- A shared component that you add or change has an accessibility test with `vitest-axe`. Some older ones still lack it.
- `foundation.spec.ts`, `reader.spec.ts`, `scan.spec.ts`, `contrast.spec.ts` and `removal.spec.ts` run on the development server, `build.spec.ts` on the final build. `design.spec.ts` compares `/design` with its reference screenshots, in the browsers of a Docker image. `/design` only exists in development.
- jsdom has no camera, no layout and no barcode reader. Anything that depends on them is checked in a browser, with the `verify` skill. `reader.spec.ts` gives drawn barcodes to the real reader, and `e2e/camera.ts` shows one to the camera.

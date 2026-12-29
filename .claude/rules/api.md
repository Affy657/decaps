---
paths:
  - 'apps/api/**'
  - 'contracts/**'
---

# API

## Layers

Four projects in `apps/api/src`. Project references and `Decaps.ArchitectureTests` impose the direction:

| Project | Role | Depends on |
|---|---|---|
| `Decaps.Domain` | entities and values | nothing |
| `Decaps.Application` | use cases and ports | `Domain` |
| `Decaps.Infrastructure` | EF Core, Postgres, adapters | `Application` |
| `Decaps.Api` | HTTP routes, assembly | `Application`, `Infrastructure` |

Two projects stay out of these layers: `Decaps.Seed` loads the catalog, and `Decaps.AppHost` describes the local environment that `pnpm dev` starts. A new service or variable of the environment is added to `AppHost.cs`.

## Code

- A route holds no business rule: it translates HTTP to a use case.
- **A new route starts with its row in `docs/access-matrix.md`**, with the intended rule. `AccessMatrixTests` replays it.
- A route asks for a session unless it says `AllowAnonymous`.
- A port is an interface in `Application`, its adapter lives in `Infrastructure`.
- An entity protects its own rules. Nobody changes its fields from outside.
- An expected outcome is a type, a refusal is a business error, an exception is a real failure.
- An answer leaves with `no-store` unless its route chooses a `Cache-Control`. Without this header, Firebase Hosting keeps a 404 for ten minutes and gives it to everyone. `infra/firebase-hosting.json` sets no `Cache-Control` under `/api`, since it would replace the one of the route.
- Firebase Hosting adds the headers of `infra/firebase-hosting.json` to the files it serves, not to an answer of Cloud Run. `HostedWebPage` copies the protections of the site to the page of a profile link or of a beer link, and its test fails when a header of the site is not copied.
- The preview of a link takes the place of the one of the home in `apps/web/index.html`: the tags that follow `<title>` there stay together, so that `LinkPreview` replaces them all.
- Errors leave as `ProblemDetails`. A new business error carries a stable code, never a sentence to display.
- Time goes through `TimeProvider`. Every async call passes its `CancellationToken`.
- A concrete public class is `sealed`.
- XP, level, counts and ranking are computed on read, never stored, see `docs/adr/0012-*`. Only the number of facts paid by an approved change is kept, see `docs/adr/0058-*`.

## Tests

- Domain rules and use cases: `Decaps.UnitTests`, with an in-memory port.
- The local environment: `Decaps.AppHost.IntegrationTests` starts it whole and asks through the app whether the API and its database are ready.
- Routes and queries: `Decaps.Api.IntegrationTests`, on a real Postgres started by Testcontainers. Never on an EF in-memory database.

## Schema

A schema change goes through a migration. From `apps/api`:

```bash
dotnet tool restore
dotnet ef migrations add <Name> --project src/Decaps.Infrastructure --output-dir Persistence/Migrations
dotnet ef migrations has-pending-model-changes --project src/Decaps.Infrastructure
```

Read the generated migration before committing it: a rename often comes out as a drop and a create, which loses the data.

**The version online must also read what the next one writes**, because going back leaves the database as it is. A column that becomes nullable, or a new value in a stored code, breaks the version that does not expect it. One version learns to read it, the next one writes it.

The API runs without the language data of the system (`InvariantGlobalization`): `string.Normalize` leaves accents in place without an error, while the tests, which have this data, do not show it. Text that ignores accents is compared by Postgres, as `username_key` does.

## Contract

After any change to a route or a response, from the root:

```bash
dotnet build apps/api/Decaps.slnx -c Release
pnpm run openapi:types
```

The first writes `contracts/decaps-api.json`, the second the types of the front. Commit both, and never edit them by hand.

## Packages

Versions live in `apps/api/Directory.Packages.props`. Commit the `packages.lock.json` files that change with them: the CI restores in locked mode.

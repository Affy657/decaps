# 0002 A hexagonal .NET 10 API, one project per layer

- Status: Accepted
- Date: 2026-11-06, clarified on 2026-12-24

## Context

The XP, merge and check rules have to stay correct for years, and be testable without a database or a network. Adrien is a .NET developer.

## Decision

**A hexagonal architecture.** The business logic is at the center and knows neither the database nor the web. It declares **ports**, and the rest plugs into them through **adapters**.

| Project | Role in the hexagon | May use |
|---|---|---|
| `Decaps.Domain` | The core: beers, collection, XP, codes, with their rules | nothing, no package |
| `Decaps.Application` | The use cases, and the ports they require | `Domain` |
| `Decaps.Infrastructure` | The outgoing adapters: Postgres, photos, emails, Google | `Application` |
| `Decaps.Api` | The incoming adapter: HTTP, and the assembly | `Application`, `Infrastructure` |

- **A forbidden dependency does not compile.** What the compiler cannot see is held by architecture tests: a route never names EF Core, and the two central projects add no technical package.
- **One use case per class**, called directly by the route, with a single `ExecuteAsync` method.
- **A port describes a need** (`IBeerCatalog`), never a table. No generic `IRepository<T>`.
- **Writing goes through the domain. Reading may go straight to the point**: the collection, the leaderboard and the activity feed are dedicated queries, behind a port.
- **In each project, one folder per subject**: `Beers`, `Collections`, `Members`, `Friends`, `Moderation`, `Accounts`.

## Alternatives ruled out

- **MediatR or a homemade mediator**: one more indirection between the route and the code. Same choice as Movie Picker.
- **A single project arranged in folders**: the boundaries would rely on discipline. Movie Picker moved away from it on 2026-12-22.
- **Microservices**: a single team, a single database, no need.
- **Supabase or Firebase for the whole server**: faster at the start, but the rules would be scattered.
- **Everything in TypeScript**: less waiting on wake-up, but the foundation would have to be thrown away.
- **.NET 11**: its support ends on the same day as that of .NET 10, 2028-11-14.

## Consequences

- The foundation already has this shape. The architecture tests are missing.
- A use case is tested with doubles of its ports, without a database or an HTTP request.
- The server falls asleep when nobody uses it. The app wakes it up as soon as it opens.

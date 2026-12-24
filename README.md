# Décaps'

A PWA between friends: you scan the barcode of a beer, it joins your collection, you rate it, and you compare yourself with the people you follow.

## Requirements

Node 24 or later, pnpm 10, the .NET 10 SDK, Docker.

## Getting started

```bash
pnpm install
```

```bash
docker compose up -d
```

```bash
dotnet run --project apps/api/src/Decaps.Seed
```

```bash
pnpm run dev:api
```

```bash
pnpm run dev:web
```

- App: <http://localhost:5183>.
- Components: <http://localhost:5183/design>.
- API: <http://localhost:5080>, contract at `/openapi/v1.json`.

The `Decaps.Seed` command loads the invented beers of the `catalogue` folder. It is safe to run again: it updates the catalog and deletes no beer. Another folder can be given as an argument.

## Testing on a phone

The camera requires HTTPS outside `localhost`.

```bash
pnpm run dev:phone
```

Open the `Network` address displayed, on the same Wi-Fi, and accept the local certificate.

## Verifying

The quick checks, also run before every push:

```bash
pnpm run verify:quick
```

Everything, like the CI:

```bash
pnpm run verify:local
```

The repository rules are in [AGENTS.md](AGENTS.md), and the product in [docs/PLAN.md](docs/PLAN.md).

# Décaps'

A PWA between friends: you scan the barcode of a beer, you say that you tasted it, it joins your collection, you rate it, and you compare yourself with the people you follow.

## Requirements

Node 24 or later, pnpm 10, the .NET 10 SDK, Docker.

## Getting started

Docker must be running. From a fresh clone, one command does the rest:

```bash
pnpm dev
```

It installs the web packages, starts Postgres, loads the invented beers of the `catalogue` folder, then starts the API and the app. No variable, no secret and no account is needed. The first run also downloads [Aspire](https://aspire.dev), about 180 MB. Ctrl+C stops everything, and the data stays.

- App: <http://localhost:5183>.
- Components: <http://localhost:5183/design>.
- API: <http://localhost:5080>, contract at `/openapi/v1.json`.
- Dashboard: <http://localhost:15183>, with the logs and every request down to its SQL. Open it with the link displayed at startup, which carries its access token.

**The first start stays on the certificates**: Aspire has the local development certificate of .NET trusted, and Windows can ask to confirm it in a window. The start waits for the answer.

**Several copies at once**: `pnpm dev --isolated` in another folder takes free ports and its own database. The dashboard displays the addresses.

**From another terminal**: `pnpm aspire logs api`, `pnpm aspire otel traces api` and `pnpm aspire stop`.

**Another catalog**: while the app runs, `dotnet run --project apps/api/src/Decaps.Seed -- <folder>` loads it. The next start loads the invented beers again, next to the others.

**The start stops on a port already in use**: the message names it. On port 5433, it is often the container of the former `compose.yaml`: `docker stop decaps-postgres-1`.

**Starting from an empty database**: stop the app, then delete its Docker volume, `decaps.apphost-…-postgres-data`.

The Aspire command line sends usage statistics to Microsoft, unless the variable `ASPIRE_CLI_TELEMETRY_OPTOUT` is `true`.

## Testing on a phone

The camera requires HTTPS outside `localhost`. While `pnpm dev` runs, in another terminal:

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

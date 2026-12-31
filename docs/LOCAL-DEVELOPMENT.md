# Local development

The [README](../README.md#getting-started) starts the app. This page covers what comes after.

## What `pnpm dev` does

It installs the web packages, starts Postgres, loads the invented beers of the `catalogue` folder, then starts the API and the app. The first run also downloads [Aspire](https://aspire.dev), about 180 MB. Ctrl+C stops everything, and the data stays.

**The first start stays on the certificates**: Aspire has the local development certificate of .NET trusted, and Windows can ask to confirm it in a window. The start waits for the answer.

The Aspire command line sends usage statistics to Microsoft, unless the variable `ASPIRE_CLI_TELEMETRY_OPTOUT` is `true`.

## Everyday commands

| Need | Command |
|---|---|
| Run a second copy, from another folder | `pnpm dev --isolated` takes free ports and its own database. The dashboard displays the addresses |
| Read the logs from another terminal | `pnpm aspire logs api` |
| Read the requests | `pnpm aspire otel traces api` |
| Stop from another terminal | `pnpm aspire stop` |
| Load another catalog | While the app runs, `dotnet run --project apps/api/src/Decaps.Seed -- <folder>`. The next start loads the invented beers again, next to the others |
| Start again from an empty database | Stop the app, then delete its Docker volume, `decaps.apphost-…-postgres-data` |

**The start stops on a port already in use**: the message names it. On port 5433, it is often the container of the former `compose.yaml`: `docker stop decaps-postgres-1`.

## Testing on a phone

The camera requires HTTPS outside `localhost`. While `pnpm dev` runs, in another terminal:

```bash
pnpm run dev:phone
```

Open the `Network` address displayed, on the same Wi-Fi, and accept the local certificate.

## Trying a rare screen

Sign in as `admin@example.com`, the admin of the local app: the code of the email is in `pnpm aspire logs api`. A blue flask then shows on every screen, and opens the cases that are hard to reach by hand, such as a suspended account or a limit reached. Nothing is saved, and the site online does not have it, see [0085](adr/0085-the-test-cases-stay-off-the-site.md).

## Verifying

`pnpm run verify:quick` plays the fast checks, and a `pre-push` hook runs it before every push. `pnpm run verify <group>` plays one group of the CI, and `pnpm run verify:local` plays them all.

The groups and their thresholds are in the [rules of the quality gates](../.claude/rules/quality-gates.md).

# 0013 A workstation that starts with one command, with Aspire

- Status: Accepted
- Date: 2026-12-24

## Context

Starting the project takes three steps: the database, the API, the front end. With several Claude sessions in parallel, the ports collide.

## Decision

An Aspire project, `apps/api/src/Decaps.AppHost`, describes the database, the catalog load, the API and the front end. `pnpm dev` starts everything, with a dashboard of logs and requests. **No secret is needed.** The fake mailbox for the sign-in codes and the local photo folder join it with the features that use them.

The API does not know Aspire: it sends its traces and logs to the collector named by the standard variable `OTEL_EXPORTER_OTLP_ENDPOINT`, and collects nothing without it.

## Alternatives ruled out

- **Docker Compose for everything**: it would require development images and losing the debugger.
- **Staying with three commands**: simple, but every session has to know what to start and in which order.
- **Aspire all the way to deployment**: Terraform already takes care of it.

## Consequences

- Same choice as Movie Picker, so nothing new to learn.
- `pnpm dev --isolated` starts several copies, each in its own folder, with free ports and its own database. Tried with two copies on 2026-12-24.
- `dnx` runs the Aspire command line, whose version is pinned in `package.json`. A test keeps it equal to the one of the packages. No tool manifest declares it: the .NET SDK 10.0.201 then refuses to run it before a restore, and in the shared one it breaks the restore of the other tools.
- A test starts the whole environment and reads a beer through the app, in the CI too. It has its own disposable database, like the others.
- Vite refuses a second server in the same folder. The orchestrated one skips this check: a quick restart and the launch test would trip on it, and Aspire already stops the previous run of the same folder.

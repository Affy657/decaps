# 0003 Postgres on Neon

- Status: Accepted
- Date: 2026-11-05

## Context

The data is closely related: beers, codes, collections, follows. The budget is close to zero.

## Decision

Postgres with EF Core. In production on Neon, Frankfurt region. On the workstation and in the tests, the same Postgres 18 in Docker.

## Alternatives ruled out

- **MongoDB**, like Movie Picker: merging entries and the leaderboard are simpler with related tables.
- **Cloud SQL**: no lasting free plan.

## Consequences

- 100 free compute hours per month: `/health` never touches the database, otherwise it no longer sleeps.
- The free history window is 6 hours, hence a backup every night.

# 0042 Google Cloud watches the backup and the hours of the database

- Status: Accepted, completed by [0070](0070-every-way-the-database-stops.md)
- Date: 2026-12-28

## Context

Two failures were silent. Neon stops the free database once it used its 100 compute hours of the month, and the app with it. The nightly backup depends on GitHub, which starts it up to eight hours late, and turns the scheduled workflows off after 60 days without activity on the repository.

## Decision

**The alerts live on Google Cloud, not on GitHub**, so that they still work when GitHub starts nothing.

1. **The backup**: Google Cloud Monitoring already counts the runs of the `decaps-erase-expired` job, which only starts once a backup is kept. No success in 36 hours sends an email. This needs no code and no key.
2. **The hours**: only Neon knows them. The `Database usage` workflow reads them every six hours and sends them to Monitoring, which writes at 70 and at 90 hours, and when the measures stop.
3. **The compute of Neon stays at 0.25 CU**, so 100 hours last 400 hours awake and a peak cannot use up the month in two days.

## Alternatives ruled out

- **A workflow that checks the backup**: it stops at the same time as what it watches.
- **A scheduled job on Google Cloud for the hours**: one more service and one more paid secret, when the third alert already says that the measures stopped.
- **The emails of Neon**: they exist only on its paid plans.
- **The paid plan of Neon**: nothing requires it for a beta of ten members, estimated between 30 and 55 hours a month.

## Consequences

- The key of Neon can change the database, because Neon has no key that only reads. It is a secret of GitHub that a single workflow uses.
- An erasure that fails sends the same email as a missing backup.
- Google plans to charge for alerts, not before September 2027: the budget alert will say so.

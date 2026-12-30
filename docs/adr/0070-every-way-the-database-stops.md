# 0070 An email for every way the database stops

- Status: Accepted
- Date: 2026-12-30

## Context

An audit before the beta found three gaps beside [0042](0042-google-watches-the-backup-and-the-database.md). The free plan of Neon also stops the database once it sent 5 GB in the month, and nothing measured it. The regular check of Google asks `/health`, which never touches the database, so the app could be down for everyone without an email. And a single backup at night, which GitHub starts up to eight hours late, could lose more than a day of additions.

## Decision

1. **The gigabytes**: `Database usage` also sends what Neon transferred, and Monitoring writes at 3.5 and at 4.5 GB.
2. **The database that does not answer**: each opening of the app already asks `/health/ready`, which answers 503 without a database. One 503 in five minutes sends an email. In the week before, the API gave none.
3. **Two backups a day**, each one restored elsewhere before it is kept, as before.

## Alternatives ruled out

- **A regular check of `/health/ready`**: it would keep Neon awake, about 180 hours a month out of 100.
- **An alert on the logs, limited to the address of `/health/ready`**: more precise, but the account of Terraform would need the right to manage the logs.

## Consequences

- An outage of the database is only seen when someone opens the app. Without a visitor, nobody is waiting either.
- A sign-in email that cannot be sent also answers 503, so it sends the same email.
- A backup wakes the database for a few minutes, so the second one costs about one hour of the free 100 each month.

# 0019 An access matrix replayed by the tests

- Status: Accepted
- Date: 2026-12-24

## Context

Most flaws in an app of this kind are a route that answers the wrong person: someone else's collection, an admin page, a blocked profile.

## Decision

`docs/access-matrix.md` says, route by route, what each person can do: visitor, member, author of the data, admin. A test reads this table and replays every cell against the real API.

- A route missing from the table makes the CI fail.
- The line is written **before** the route, with the intended rule.
- A non-admin receives 404 on the admin pages: they cannot be guessed.

## Alternatives ruled out

- **Checking during review**: an omission is not visible.
- **Testing every permission by hand in every route test**: the missing cases are not visible either.

## Consequences

- Taken from Movie Picker, where it already exists.
- Costs one line per route if we start right away, a big catch-up otherwise.

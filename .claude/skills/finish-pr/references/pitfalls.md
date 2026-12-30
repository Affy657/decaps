# Traps already paid for

What a computer does not report, or reports late. Add one when it cost a round trip with the CI. Remove it when a local check catches it.

## Git and signatures

- In an online session, keep the default committer, `Claude <noreply@anthropic.com>`. With another one, GitHub cannot verify the signature and the CI refuses the commit.
- An unsigned commit already pushed does not become valid with a new commit on top. The branch has to be redone from `master`.
- `master` was rewritten on 2026-12-24. A branch started before brings back the old history: start again from `origin/master`.

## Checks

- The complete journeys share the limit of 30 sign-in codes a day by invitation. A journey signs up as few members as it can: each one counts twice, for Android and iPhone, and once more for a retry. Beyond, the last tests wait for a code that never comes.
- The API tests run in a random order on one database. A row of the access matrix that changes the shared `KnownMember` for good fails other rows, on some runs only.
- `verify:quick`, `verify api` and `verify security` need Docker to be running.
- A change to an API package without its `packages.lock.json` passes locally, then fails in the CI, which restores in locked mode.
- Some answers of `e2e` are written by hand, outside of `e2e/account.ts`, as in `longTexts.spec.ts`. A new field of the contract crashes their page while the types stay green: search `e2e` for the address of the answer, and play each file that gives it.
- SonarCloud does not follow a list that a local function fills: it takes `failures.Count > 0` for always false, and its check, which only runs on the pull request of a version, turns red. A small class that holds the list avoids it.

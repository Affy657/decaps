# Traps already paid for

What a computer does not report, or reports late. Add one when it cost a round trip with the CI. Remove it when a local check catches it.

## Git and signatures

- In an online session, keep the default committer, `Claude <noreply@anthropic.com>`. With another one, GitHub cannot verify the signature and the CI refuses the commit.
- An unsigned commit already pushed does not become valid with a new commit on top. The branch has to be redone from `master`.
- `master` was rewritten on 2026-12-24. A branch started before brings back the old history: start again from `origin/master`.

## Checks

- `verify:quick`, `verify api` and `verify security` need Docker to be running.
- A change to an API package without its `packages.lock.json` passes locally, then fails in the CI, which restores in locked mode.

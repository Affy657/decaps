# 0091 During the beta, versions go online without asking

- Status: Accepted, for the whole beta
- Date: 2026-12-31

## Context

[0043](0043-versions-without-asking-until-the-beta.md) let every version go online without asking until the beta opened, since nobody else used the app. On the evening of the opening, Adrien was asked again, knowing that a fault would now reach his friends too. One yes for the next version was recommended. Adrien chose every version, for the whole beta, so that what the friends report is repaired faster.

## Decision

**During the beta, Claude puts each version online without asking, as soon as it is green.**

- **The safeguards stay**: every check of the version is green, the database is saved before, and the site is checked after.
- **Claude says afterwards what went online**, with the list of what to try.
- **Deleting data online or spending money is still asked**, each time.
- **After the beta, [0035](0035-adrien-approves-each-version.md) applies again**, one yes for one version, unless Adrien says otherwise.

## Alternatives ruled out

- **The next version only, then one yes for each**: Adrien keeps the last word before the friends see a change, but a repair waits for an answer, even at night.

## Consequences

- A fault that the checks miss reaches the friends before Adrien sees it. Going back is `Deploy` with the previous number.

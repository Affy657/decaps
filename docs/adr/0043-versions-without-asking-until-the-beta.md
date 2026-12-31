# 0043 Until the beta opens, versions go online without asking

- Status: Replaced by [0091](0091-versions-without-asking-during-the-beta.md)
- Date: 2026-12-28

## Context

[0035](0035-adrien-approves-each-version.md) asks Adrien before each version. Finished work then waits for an answer, and Adrien wants small and frequent versions, to try each change as soon as it is ready. Asked again the same day, Adrien chose to let every version go online until the beta opens, planned on 2026-12-31. Until then, nobody else uses the app for real.

## Decision

**Until the beta opens, Claude puts each version online without asking, as soon as it is green.**

- **The safeguards stay**: every check of the version is green, the database is saved before, and the site is checked after.
- **Claude says afterwards what went online**, with the list of what to try.
- **Deleting data online or spending money is still asked**, each time.
- **When the beta opens, 0035 applies again**, one yes for one version, unless Adrien says otherwise.

## Alternatives ruled out

- **One question for each version**: with several versions a day, Adrien would answer all day, or each version would wait.

## Consequences

- A fault that the checks miss is online before Adrien sees it. Going back is `Deploy` with the previous number.

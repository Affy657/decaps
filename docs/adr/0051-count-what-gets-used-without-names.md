# 0051 Count what gets used, by week and without names

- Status: Accepted
- Date: 2026-12-29

## Context

The beta opens soon, and the next features should follow what the members really use. The Privacy page promises no audience measurement tool.

The database already dates the beers added, the follows and the beers sent. It keeps no trace of a scan, which only reads, see [0030](0030-a-scan-reads-a-button-adds.md), and a session only remembers the day of its last visit, so the active members of a past week are lost.

## Decision

- **The admin has a page, "What gets used"**, with the last six weeks: active members, scans, beers added, friends followed, beers sent. It also says how many members came back a week or more after they joined.
- **`week_totals` keeps two numbers for each week**, the active members and the scans, and no member. A week goes from Monday to Sunday, in universal time.
- **A scan adds one** when the app looks a code up, whatever the answer.
- **The active members are counted again** from the sessions at the first call of a session in the day, at a sign-in and when the admin opens the page. The week keeps the highest count, so that a call sent twice changes nothing.
- **The rest is computed on read**, from the dates that the database already has.
- **The report starts at the first week counted**, rather than showing zeros for weeks that nobody counted.
- **The Privacy page says it**: the totals, and that the day of the last visit also serves to count who comes back.

## Alternatives ruled out

- **An audience tool**, even one that we host: the Privacy page promises none, and the figures wanted fit in one query.
- **One row per member and per week**: exact, but it would keep a history of when each member came, for a figure that does not need it.
- **Counting from the technical logs**: they are kept 30 days, with addresses.

## Consequences

- When a member signs out or deletes their account during a week, the next new visitor of that week may not raise its count. The figure can be a little low, never too high.
- A member who signed out everywhere does not count among the ones who came back.
- A beer removed, a friend unfollowed or an account deleted leaves the figures of its week.
- The first week is partial: counting starts when the version goes online.

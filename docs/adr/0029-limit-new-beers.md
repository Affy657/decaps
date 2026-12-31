# 0029 A limit on the new beers of a member

- Status: Accepted
- Date: 2026-12-25

## Context

Nothing stopped a member from scanning a whole shelf of a supermarket. The leaderboard, the level and the tiers then say nothing any more. Adrien asked for a limit and chose it on 2026-12-25, among three that were tried on made-up evenings: a table of six friends that scans two rounds, and someone who scans a shelf for three hours.

## Decision

A collection takes **5 new beers in 10 minutes, 8 in 1 hour, 15 in 4 hours and 30 in 24 hours**. The four hold together, and the member waits for the longest.

- The limit is on what enters the collection, never on reading a code. A format that is already there, or a scan sent again, is never refused.
- A new beer, a new format and a beer that nobody had scanned all count the same.
- The first 10 of a member are free, so that they can enter the beers they have at home.
- A deleted beer still counts, until the night erases it.
- The admin has no limit.
- A correction is never refused: disputing the beer of a code, or changing a format, can bring one in at the limit. It takes a new code each time, a dispute goes to the admin, and what it adds counts for the next scans.
- Beyond the limit, the answer to the addition is `limitReached`, with the beer and the seconds left. The app shows the beer without adding it. An unknown code is refused before its photo is taken.

The rule is written once, in `ScanLimits`, and reads the dates that the collection already keeps. The API gives a duration, not a date, because the clock of a phone can be wrong. The scans of one member are counted one after the other, under a lock on the member, so that many scans at once do not pass.

### The opening week

Adrien asked on 2026-12-31 to double the limits for a week, so that the first members of the beta can enter many beers. From December 31, 2026 to January 7, 2027 included, in Paris time, a collection takes 10 new beers in 10 minutes, 16 in 1 hour, 30 in 4 hours and 60 in 24 hours. The first 10 stay free.

The 30 additions to the catalog a day double too. Otherwise a member whose beers are not in the catalog yet would stop at half of the 60.

`OpeningWeek` holds the two dates, and the ordinary limits come back alone, without a version.

## Alternatives ruled out

- **Three beers, then two, then one, every ten minutes**: it stops a table of friends in its second round, and without a limit for the day someone patient still records 147 beers in 24 hours.
- **A softer limit**, 8 in 10 minutes, 15 in 3 hours and 30 in 24 hours: it lets 15 beers of a shelf pass in half an hour.
- **A sanction when the limit is reached**: an honest evening can reach it. The wait is enough.

## Consequences

- A new member can still record 15 beers at once: the 10 free ones, then 5. During the opening week, it is 20.
- `OpeningWeek` and its sentence behind the "i" go away once the week is over.
- Emptying a collection gives the free beers back the next day. The four limits still hold after them.
- The "i" of the screen repeats the four numbers, in French and in English, and says until when they double. They change together.
- An installed app older than this decision shows its error page instead of the refusal, until it updates.

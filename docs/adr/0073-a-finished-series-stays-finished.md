# 0073 A finished series stays finished

- Status: Accepted, its display comes later
- Date: 2026-12-30

## Context

The catalog grows: we look for whole ranges, members add beers, and a brewery brings out new ones every year. A series that takes one more beer opens again for those who had finished it, see [0063](0063-series-of-chosen-beers.md). Adrien finds that frustrating: new beers should show as new beers to taste, and take nothing back.

How to show it is not chosen yet. But what is not written down today cannot be found again later.

## Decision

**A series remembers when each of its beers joined it.** `series_beers` gets `joined_at`, and nothing is stored about the members.

- **The rest is computed on read**, from the dates that the collection already keeps. A member finished a series if, on some day, they had every beer that was in it that day, with at least two beers.
- **A beer counts from the day members see it**: the later of its `joined_at` and of the approval of its addition, which the database already keeps.
- **Rewriting a series keeps the date of the beers that stay.** A beer that left and comes back joins again. A merge keeps the older of the two dates.
- **The beers already there when the column arrives take the date of that day**, as do those that the previous version writes after a step back. Whoever has them all has finished the series.
- **Beers are added to an existing series only once this version is online.** Before that, a new beer would take the same date as the others.

## Alternatives ruled out

- **Writing down each finished series for each member**: a series is finished by an addition, a merge, an approval, a correction of a code or a rewritten series. Each of these paths would have to write it, and the first one forgotten would lose it. It would also be data about the members, to export and to erase.
- **Freezing a series and writing a second one**: two crates for one brand, and the list grows without end.

## Consequences

- Until the display exists, a longer series still shows as open. Nothing is lost: the display will find those who had finished it.
- A member who removes a beer from the collection has no longer finished the series, as today.
- When one rewriting takes a beer out and puts another in, a member who only missed the first one counts as having finished. This errs on the kind side.
- The page of a brewery counts beers too, without a list written by hand. Its display will need the same kind of date, for the day a beer got its brewery.

# 0068 Pages by section

- Status: Accepted
- Date: 2026-12-29

## Context

Each new feature found its place on a page that existed already. The profile ended up opening the series, the map, the wish list, the cans that are not beers and the tools, and the activity of the friends had a tab apart from the friends. Adrien felt the app loaded, and asked to put the pages back in order before the beta, without a new style.

## Decision

**The bottom bar asks one question per tab, and a page lives in the tab that answers it.**

| Tab | Question | Pages |
|---|---|---|
| Collection | What do I have? | The collection |
| Séries | What am I missing? | The series, the breweries, the wish list |
| Scanner | What is this one? | The scan |
| Amis | What are the others drinking? | The activity, the leaderboard |
| Profil | Where am I? | The level, the favorites, the figures, the cans that are not beers |

- **The friends share one title**, and a row of names under it goes from one page to the other, with `SectionTabs`. The series lead to the wish list and to the breweries by two shelves and two buttons, since Adrien took their row of names away on 2026-12-30.
- **Every page keeps its address**, so a notification, a link or a shortcut made before still opens it.
- **The first page of the friends is the activity**, since it is the one that changes every day.
- **What is rarely opened lives in the settings**, such as the tools.

It replaces the way in from the profile that [0063](0063-series-of-chosen-beers.md) and [0066](0066-map-of-the-breweries.md) had chosen.

## Alternatives ruled out

- **The friends in the profile**, to give their tab to the series: the leaderboard and the activity would be two touches away.
- **One long page per tab**, with the wish list and the map under the series: the pages would be loaded again.
- **A sixth tab**: five names already share the width of the smallest phone.

## Consequences

- A new page joins one of the five tabs, or opens from a page that is there already. The profile is not the default place any more.
- A row holds three names at most, so that they stay readable on the smallest phone.

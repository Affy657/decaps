# 0061 Keep what was seen on the phone

- Status: Accepted
- Date: 2026-12-29

## Context

The phone kept the collection and the profile, see [0050](0050-a-copy-of-the-collection-on-the-phone.md). Everything else lived in memory: each opening of the app asked again for the friends, the activity, the pages of beers and the photos. Without a network, those screens were empty.

## Decision

The phone keeps what the member saw, shows it at once, then reads the server.

| What | Where | How long | At sign-out |
|---|---|---|---|
| Photos of the catalog | `catalog-photos`, by the service worker | The last 1,000 | Stay, anyone can read them |
| Profile pictures and photos that the member took | `member-photos`, by the service worker | A week, the last 300 | Erased |
| Friends, activity, leaderboard, pages of beers and breweries, sent beers, the wish list, the series, the oddities | `member-answers`, by `shared/api/keptAnswers.ts` | A week, the last 60 | Erased |

- **A photo never goes stale**: its address changes with it. So the service worker answers without asking the server. It keeps no other answer of the API.
- **A kept answer is always read again** by the screen that shows it. When that fails, the screen says "From memory", with the time of the last reading. A count that leads to a screen leaves the notice to that screen. When the server says that the page no longer exists, the screen says so and the phone forgets it. What the app removes from its memory leaves the phone too: a blocked member does not come back at the next opening.
- **A screen opened again within 30 seconds shows what was just read, without a call.** Any change that the server saves ends that delay for everything, a reading that was on its way included, so the next screen shows it. So does a notification that the member opens.
- **Only what the server said is kept.** A change shown on the screen stays in memory, accepted or not, and reaches the phone with the next reading. It never makes an old answer look just read: `changeShown` leaves the time of the reading as it was.
- **An answer belongs to one member and one version of the app.** Its record names both, and is dropped when either differs, even if the phone could not erase it.
- A query asks to be kept with `keptOnPhone`. **Left out on purpose**: the invitation, the open sessions, the strikes, the list to whom a beer can be sent, and the screens of the admin.
- The server compresses its answers, because nothing in front of it does.

## Alternatives ruled out

- **A cache in the memory of the API**: each call already reads the session in the database, and the API can stop between two visits.
- **An `ETag` on each answer**: the server would do the same work to answer "unchanged". Once compressed, 400 beers weigh about 40 KB.
- **The service worker keeps the answers too**: ruled out by [0050](0050-a-copy-of-the-collection-on-the-phone.md), for the same reasons.
- **The library that saves the whole memory of the queries**: it writes everything at each change, and one text of several hundred kilobytes for each heart is slow on a weak phone.

## Consequences

- A new version starts with an empty memory for these answers, so no guard has to check their fields.
- A picture that a friend erased can stay a week on the phone of whoever saw it, as in the storage of the server. The privacy page says it.
- In a private window, WebKit forgets these caches at each page. The app then behaves as before.

# 0036 A limit on the calls of a phone and of an address

- Status: Accepted
- Date: 2026-12-28

## Context

Codes by email, additions and new beers each had their limit, but nothing slowed down a robot, or a phone that calls the API in a loop. It could make the app slow for everyone. The documentation already promised a number of calls per member that the code did not have.

An evening between friends must never notice the limit: several phones share the address of one wifi, and a phone that opens a large collection for the first time asks for all its photos at once.

## Decision

Each count is a reserve that fills up again with time. A call takes one, and an empty reserve answers `429`, with the code `tooManyCalls`.

| Who is counted | Reserve | Fills up by |
|---|---|---|
| a session, or the address of a visitor who has none | 1,000 calls | 5 a second |
| an address, whatever the sessions behind it | 5,000 calls | 50 a second |
| the last server before ours | 20,000 calls | 200 a second |

- **The count comes before the session is looked up**, so a refused call never reaches the database.
- **A session is counted, not a member**: the member is only known after asking the database. Someone with two phones has two reserves.
- **The narrowest count comes first.** A phone in a loop is refused before it takes anything from the reserve of its wifi.
- **The address of the visitor is the one before last in `X-Forwarded-For`.** Firebase Hosting writes the address of the visitor, after anything that the visitor made up, and Cloud Run adds the server that called it. The logs of Cloud Run show that this last one belongs to Google, changes at each call and is shared by everyone.
- **The address of Cloud Run stays open**, because Firebase Hosting calls it. Someone who calls it directly can make up the address before last, and only the third count holds them.
- An IPv6 address counts for its home, its first 64 bits.
- A call without `X-Forwarded-For` does not come from the internet, and is not counted by address: the startup check of Cloud Run, or a workstation.
- The counts are kept in memory. Nothing is written about who calls.

## Alternatives ruled out

- **Cloud Armor**: it needs a load balancer, which is paid every month.
- **A count in the database**: exact with two instances, but each call would write to what it protects.
- **`Fastly-Client-IP`**: the visitor can write it.
- **Trusting the last address only when it belongs to Google**: a list of addresses to keep up to date. A missing one would put every visitor in the same reserve.
- **A fixed number of calls a minute**: it refuses the photos of a large collection, or lets a loop run much faster.

## Consequences

- With two instances, the most that Cloud Run starts, a caller can get twice the numbers. A restart fills everything up.
- A slow loop still passes, and keeps the database awake. The limit protects the speed of the app, not the free hours of Neon.
- A photo refused shows the silhouette of the beer until the next visit.
- A page opened from a link answers a refused visitor with the error alone, without the app.
- An installed app older than this decision says that the server does not answer.

# 0055 A block hides two members from each other

- Status: Accepted
- Date: 2026-12-29

## Context

Anyone can follow anyone without asking, then see their beers, raise a glass with them and send them a beer. Between friends it is what we want. Once the app opens to the public, a member needs a way to get rid of someone, without waiting for the admin.

## Decision

A member blocks another from their profile. From then on, neither exists for the other in the app.

- **It works both ways.** The profile and the collection answer `404 unknownMember`, as for a deleted account. The search, the friends, the leaderboard, the activity, the friends on a beer, the raised glasses and the sent beers leave the other out.
- **The two follows are deleted.** Unblocking does not bring them back: each one decides again. A block and a follow wait for each other, so that no follow stays between two blocked members, and two blocks at the same moment leave only one.
- **The rest is hidden, not deleted.** Raised glasses and sent beers come back after an unblock. Those that only show between friends wait for a new follow.
- **Nobody is told.** The blocked member only finds that the profile no longer opens. Only the one who blocked sees the list, in the settings, and unblocks from there.
- **Notifications stop**, because every action that sends one needs a follow, or a route that no longer finds the member.
- **The filter is written once**, in `MemberNames`: a query that shows members to a reader starts from those shown to that reader.

Three things do not change:

- **The totals of a beer count everyone.** Without names, they reveal nobody.
- **A report still arrives**, even from someone who is blocked. Otherwise, blocking first would be a way to escape a report.
- **The admin keeps working on everyone.** Their pages do not use the filter, so blocking the admin does not hide an addition or a report.

## Alternatives ruled out

- **Hiding only the one who blocks**: they would keep seeing the other in the leaderboard and in the activity.
- **Asking before a follow**: it would slow down friends, who are the reason for the app.
- **Telling the blocked member**: it invites them to answer, somewhere else.

## Consequences

- A blocked member can guess it, by opening the public link of the profile, which works without an account. That link only shows a username, a badge and two figures.
- A new account is not blocked. The admin answers that with a strike or a suspension, see [0032](0032-strikes.md).
- Every new query that names a member to another goes through the same filter, and `BlockEndpointsTests` gets its case.

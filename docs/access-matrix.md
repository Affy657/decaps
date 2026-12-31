# Access matrix

Who can do what, route by route. `AccessMatrixTests` reads the tables below and replays every cell against the real API: a wrong cell, a route without a row and a row without a route each make the CI fail. The reasons are in [decision 0019](adr/0019-access-matrix.md).

## The people

| Person | Who |
|---|---|
| Visitor | Someone without a session |
| Member | A signed-in member, whom the data does not belong to |
| Suspended | A member whom the data belongs to, and whose account is suspended |
| Author | The member whom the data belongs to |
| Admin | A member of the admin list |

## The answers

| Cell | Meaning |
|---|---|
| `yes` | The request goes through. A redirection is not a `yes`, except for the two routes whose only answer is one, listed in `Redirections`, in `AccessMatrixTests` |
| `401` | A session is needed |
| `403` | The session is known, but this person does not have the right. A suspended member gets it everywhere, except to read why, to write to the admin, to sign out and to delete the account |
| `404` | The answer does not tell whether the page or the data exists. This is what a non-admin gets on an admin route |

## Adding a route

1. Add its row **before** writing the route, with the intended rule and not the answer observed.
2. Write the route as in the code, without the `/api` prefix. `ANY` stands for a route that accepts every method, and each of them is replayed.
3. If its address has a new parameter, give it a value that exists in `ParameterValues`, in `AccessMatrixTests`. If it reads a body, add one to `Bodies`, and if it needs a query, one to `Queries`.

A cell changes when the rule changes, never to make the test pass.

## How the test replays a cell

- The visitor calls without a session. Each other person calls with the session of a member created for the cell.
- The member that a block targets is made for the cell, as the one that a strike targets.
- The author has the beer that the request targets in their collection, and received the strike that it targets. The member and the admin do not.
- After a refusal, the test reads every row of the database again: a refusal must change nothing.

- On an admin route, the data of the request is made for the cell. Nobody is its author, so the author answers like the member.

## Public

| Route | Visitor | Member | Suspended | Author | Admin |
|---|---|---|---|---|---|
| `ANY /health` | yes | yes | yes | yes | yes |
| `ANY /health/ready` | yes | yes | yes | yes | yes |
| `GET /openapi/{documentName}.json` | yes | yes | yes | yes | yes |
| `GET /photos/{photo}/{size}` | yes | yes | yes | yes | yes |
| `GET /profiles/{username}` | yes | yes | yes | yes | yes |
| `GET /beers/{beer}/public` | yes | yes | yes | yes | yes |
| `GET /{username:outsideTheApi}` | yes | yes | yes | yes | yes |
| `GET /beers/{beer:outsideTheApi}` | yes | yes | yes | yes | yes |

## Claude

No session opens `POST /mcp`, not even the one of the admin: it takes the token that Claude received after the approval of the admin, and that token opens nothing else. `AssistantConnectionTests` covers both. The three other routes are how Claude asks for a token, and `POST /assistant/tokens` gives one only for a code that the admin approved less than a minute before, or for the last refresh token, which can be shown again for a minute. The reasons are in [decision 0049](adr/0049-claude-fills-the-catalog-from-a-chat.md).

| Route | Visitor | Member | Suspended | Author | Admin |
|---|---|---|---|---|---|
| `GET /.well-known/oauth-protected-resource/api/mcp` | yes | yes | yes | yes | yes |
| `GET /.well-known/oauth-authorization-server` | yes | yes | yes | yes | yes |
| `POST /assistant/tokens` | yes | yes | yes | yes | yes |
| `POST /mcp/` | 401 | 401 | 401 | 401 | 401 |

## Sign-in

`POST /me` asks for the sign-up that `POST /auth/sessions` or `POST /auth/google/sessions` opens for someone new. None of the five people has one, so all are refused. `SignInEndpointsTests` covers the person who has just signed in.

| Route | Visitor | Member | Suspended | Author | Admin |
|---|---|---|---|---|---|
| `POST /auth/codes` | yes | yes | yes | yes | yes |
| `POST /auth/sessions` | yes | yes | yes | yes | yes |
| `DELETE /auth/sessions` | yes | yes | yes | yes | yes |
| `GET /auth/google` | yes | yes | yes | yes | yes |
| `GET /auth/google/return` | yes | yes | yes | yes | yes |
| `POST /auth/google/sessions` | yes | yes | yes | yes | yes |
| `POST /auth/passkeys/challenges` | yes | yes | yes | yes | yes |
| `POST /auth/passkeys/sessions` | yes | yes | yes | yes | yes |
| `POST /me` | 401 | 401 | 401 | 401 | 401 |

## Account

| Route | Visitor | Member | Suspended | Author | Admin |
|---|---|---|---|---|---|
| `GET /me` | 401 | yes | yes | yes | yes |
| `DELETE /me` | 401 | yes | yes | yes | yes |
| `PATCH /me` | 401 | yes | 403 | yes | yes |
| `GET /me/invitation` | 401 | yes | 403 | yes | yes |
| `PUT /me/photo` | 401 | yes | 403 | yes | yes |
| `DELETE /me/photo` | 401 | yes | 403 | yes | yes |
| `GET /me/push-key` | 401 | yes | 403 | yes | yes |
| `PUT /me/device` | 401 | yes | 403 | yes | yes |
| `DELETE /me/device` | 401 | yes | yes | yes | yes |
| `GET /me/notifications` | 401 | yes | 403 | yes | yes |
| `GET /me/notifications/new` | 401 | yes | 403 | yes | yes |
| `GET /me/recap` | 401 | yes | 403 | yes | yes |
| `PUT /me/notifications/seen` | 401 | yes | 403 | yes | yes |
| `GET /me/notifications/muted` | 401 | yes | 403 | yes | yes |
| `PUT /me/notifications/muted` | 401 | yes | 403 | yes | yes |
| `GET /me/sessions` | 401 | yes | 403 | yes | yes |
| `DELETE /me/sessions` | 401 | yes | 403 | yes | yes |
| `DELETE /me/sessions/{session}` | 401 | 404 | 403 | yes | 404 |
| `GET /me/passkeys` | 401 | yes | 403 | yes | yes |
| `POST /me/passkeys/challenges` | 401 | yes | 403 | yes | yes |
| `POST /me/passkeys` | 401 | yes | 403 | yes | yes |
| `DELETE /me/passkeys/{passkey}` | 401 | 404 | 403 | yes | 404 |
| `POST /me/feedback` | 401 | yes | yes | yes | yes |
| `GET /me/strikes` | 401 | yes | yes | yes | yes |
| `PUT /me/strikes/{strike}/acknowledgement` | 401 | 404 | 403 | yes | 404 |
| `GET /codes/{gtin}` | 401 | yes | 403 | yes | yes |
| `POST /me/scans` | 401 | yes | 403 | yes | yes |
| `GET /beers` | 401 | yes | 403 | yes | yes |
| `POST /codes` | 401 | yes | 403 | yes | yes |
| `GET /me/additions` | 401 | yes | 403 | yes | yes |
| `POST /codes/{gtin}/claims` | 401 | 404 | 403 | yes | 404 |
| `PUT /codes/{gtin}/format` | 401 | 404 | 403 | yes | 404 |
| `POST /beers/{beer}/change-requests` | 401 | yes | 403 | yes | yes |
| `GET /me/collection` | 401 | yes | 403 | yes | yes |
| `GET /me/extras` | 401 | yes | 403 | yes | yes |
| `POST /me/extras` | 401 | yes | 403 | yes | yes |
| `GET /me/extras/{extra}/photo` | 401 | 404 | 403 | yes | 404 |
| `PUT /me/extras/{extra}` | 401 | yes | 403 | yes | yes |
| `DELETE /me/extras/{extra}` | 401 | 404 | 403 | yes | 404 |
| `PUT /me/favorites` | 401 | 404 | 403 | yes | 404 |
| `GET /me/collection/{beer}/formats/{format}/photo` | 401 | 404 | 403 | yes | 404 |
| `PUT /me/collection/{beer}/formats/{format}/photo` | 401 | 404 | 403 | yes | 404 |
| `DELETE /me/collection/{beer}` | 401 | 404 | 403 | yes | 404 |
| `POST /me/collection/{beer}/restore` | 401 | 404 | 403 | yes | 404 |
| `DELETE /me/collection/{beer}/formats/{format}` | 401 | 404 | 403 | yes | 404 |
| `POST /me/collection/{beer}/formats/{format}/restore` | 401 | 404 | 403 | yes | 404 |
| `PUT /me/collection/{beer}/rating` | 401 | 404 | 403 | yes | 404 |
| `DELETE /me/collection/{beer}/rating` | 401 | 404 | 403 | yes | 404 |
| `PUT /me/collection/{beer}/taste` | 401 | 404 | 403 | yes | 404 |
| `PUT /me/collection/{beer}/like` | 401 | 404 | 403 | yes | 404 |
| `DELETE /me/collection/{beer}/like` | 401 | 404 | 403 | yes | 404 |
| `GET /me/collection/{beer}/recipients` | 401 | 404 | 403 | yes | 404 |
| `POST /me/collection/{beer}/recipients` | 401 | 404 | 403 | yes | 404 |

## Friends

Any member may read the profile and the collection of any other, without the hearts, the tastes nor the photos that the member took, and follow without asking. The same goes for the cans that are not beers, except those that a member added: they stay out of the shelf and of its count until an admin checks them, unless the reader has the same can. A follow belongs to the one who follows. A cheer goes to a beer that the other member has, never to your own, and everyone who sees that beer in the activity sees who cheered. The page of a beer names only the friends of the reader who have it, and counts everyone. It also names the members who completed it, friends or not, except behind a block, and on a beer that the reader has, who cheered them. Its public page counts too, names nobody, and answers `404` until an admin has checked a beer that a member added. So that a total does not give one member away, the hearts are counted from three members who have the beer, and visitors see the average from three ratings. The average taste shows once three members noted it. A beer goes only to a member who follows the sender, so unfollowing stops what someone sends, and only the two of them see it. Only the member sees their own wish list.

Blocking a member hides the two from each other: every route of this table that names a member then answers as if the other did not exist, whoever blocked, and their names leave the lists. Two things go on: the totals of a beer count everyone, and a report still arrives, so that nobody escapes one by blocking first. `BlockEndpointsTests` covers both sides. The reasons are in [decision 0056](adr/0056-block-a-member.md).

A beer that a member added reads without its name until an admin checks it, in every route of this table and in the wish list, and `GET /beers` leaves it out. The member who added it and those who have or had it read it whole, and so does whoever scans its code. `UncheckedBeerTests` covers each case. The reasons are in [decision 0060](adr/0060-hide-the-name-of-an-unchecked-beer.md).

| Route | Visitor | Member | Suspended | Author | Admin |
|---|---|---|---|---|---|
| `GET /members` | 401 | yes | 403 | yes | yes |
| `GET /members/{username}` | 401 | yes | 403 | yes | yes |
| `GET /members/{username}/collection` | 401 | yes | 403 | yes | yes |
| `GET /members/{username}/extras` | 401 | yes | 403 | yes | yes |
| `GET /profile-photos/{profilePhoto}` | 401 | yes | 403 | yes | yes |
| `PUT /me/following/{username}` | 401 | yes | 403 | yes | yes |
| `DELETE /me/following/{username}` | 401 | yes | 403 | yes | yes |
| `GET /me/following` | 401 | yes | 403 | yes | yes |
| `GET /me/followers` | 401 | yes | 403 | yes | yes |
| `GET /me/blocked-members` | 401 | yes | 403 | yes | yes |
| `PUT /me/blocked-members/{username}` | 401 | yes | 403 | yes | yes |
| `DELETE /me/blocked-members/{username}` | 401 | yes | 403 | yes | yes |
| `GET /me/leaderboard` | 401 | yes | 403 | yes | yes |
| `GET /me/leaderboard/world` | 401 | yes | 403 | yes | yes |
| `GET /me/leaderboard/world/ranks` | 401 | yes | 403 | yes | yes |
| `GET /beers/{beer}` | 401 | yes | 403 | yes | yes |
| `GET /breweries` | 401 | yes | 403 | yes | yes |
| `GET /breweries/{brewery}` | 401 | yes | 403 | yes | yes |
| `GET /breweries/{brewery}/logos/{logo}` | 401 | yes | 403 | yes | yes |
| `GET /series` | 401 | yes | 403 | yes | yes |
| `GET /me/feed` | 401 | yes | 403 | yes | yes |
| `GET /me/wishes` | 401 | yes | 403 | yes | yes |
| `PUT /me/wishes/{beer}` | 401 | yes | 403 | yes | yes |
| `DELETE /me/wishes/{beer}` | 401 | yes | 403 | yes | yes |
| `PUT /members/{username}/collection/{beer}/cheer` | 401 | yes | 403 | yes | yes |
| `DELETE /members/{username}/collection/{beer}/cheer` | 401 | yes | 403 | yes | yes |
| `GET /me/sent-beers` | 401 | yes | 403 | yes | yes |
| `POST /members/{username}/reports` | 401 | yes | 403 | yes | yes |

## Admin

Being on the admin list is not enough: the admin of this table passed the second check on this session within the last quarter of an hour. Without it, every admin route answers `403` with `secondCheckNeeded`, except the routes of the second check itself, which are how one passes it. The proof opens the admin for twelve hours. The sensitive routes ask for one of less than fifteen minutes: giving or taking back a strike, alone or with a rejection, blocking or unblocking additions, deleting or merging beers, detaching, replacing or moving a code, letting Claude in and replacing the key. `SecondCheckEndpointsTests` replays the first rule on every route, and the second on each sensitive action. The reasons are in [decision 0048](adr/0048-second-check-for-the-admin.md).

| Route | Visitor | Member | Suspended | Author | Admin |
|---|---|---|---|---|---|
| `GET /admin/reviews` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/additions/{addition}/photo` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/additions/{addition}/back-photo` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/additions/{addition}/approval` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/additions/{addition}/rejection` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/extra-additions/{extraAddition}/photo` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/extra-additions/{extraAddition}/approval` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/extra-additions/{extraAddition}/rejection` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/extras/{extra}/photo` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/claims/{claim}/approval` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/claims/{claim}/rejection` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/change-requests/{changeRequest}/approval` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/change-requests/{changeRequest}/rejection` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/reports/{report}/photo` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/reports/{report}/approval` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/reports/{report}/rejection` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/feedback/{feedback}/handling` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/members/{username}/additions` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/members/{username}/addition-block` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/members/{username}/addition-block` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/members/{username}/strikes/{strike}` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/members/{username}/strikes/{strike}` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/beers` | 401 | 404 | 403 | 404 | yes |
| `POST /admin/beers` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/beers/{beer}` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/beers/{beer}` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/beers/{beer}/formats/{format}/photo` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/beers/{beer}` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/beers/{beer}/info` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/breweries` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/breweries/{brewery}` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/breweries/{brewery}/logo` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/catalog-gaps` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/usage` | 401 | 404 | 403 | 404 | yes |
| `POST /admin/notifications/trial` | 401 | 404 | 403 | 404 | yes |
| `POST /admin/beers/merge` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/codes/{gtin}` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/codes/{gtin}` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/codes/{gtin}/replacement` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/codes/{gtin}/beer` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/assistant` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/assistant` | 401 | 404 | 403 | 404 | yes |
| `POST /admin/assistant/authorizations` | 401 | 404 | 403 | 404 | yes |
| `DELETE /admin/assistant/facts/{fact}` | 401 | 404 | 403 | 404 | yes |
| `GET /admin/second-check` | 401 | 404 | 403 | 404 | yes |
| `POST /admin/second-check/key` | 401 | 404 | 403 | 404 | yes |
| `PUT /admin/second-check/key` | 401 | 404 | 403 | 404 | yes |
| `POST /admin/second-check/proofs` | 401 | 404 | 403 | 404 | yes |

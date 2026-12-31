# 0092 One notification for approvals that follow each other

- Status: Accepted, replaces for the approvals the sending within the request of [0024](0024-notifications-by-web-push.md)
- Date: 2026-12-31

## Context

The admin, or Claude through its access, checks the additions one by one, and each approval rang the phone of the member at once. Someone who adds many beers received as many notifications in a few minutes. Adrien asked for a single one.

Replacing the last notification by the next, with the same tag, only works on Android: iOS shows them one under the other, see the bugs [258922](https://bugs.webkit.org/show_bug.cgi?id=258922) and [319860](https://bugs.webkit.org/show_bug.cgi?id=319860) of WebKit. So the server has to send fewer.

## Decision

1. **The phone rings once the approvals of a member have stopped for 10 minutes.** Each new approval starts the 10 minutes again. The members do not wait for each other.
2. **One approval keeps its sentence**, with the name of the beer. **Several give their number**, "8 de tes ajouts sont validés, merci", and open the collection, where the cap of [0093](0093-uncap-what-is-new.md) shows what they gave: the page of the notifications would mark them as seen first. A photo and a fact count as additions.
3. **The app shows each approval at once**, on its own row of the page of the notifications, with its beer. What the member has seen there before the 10 minutes end is left out of the notification, and so are the kinds that they muted.
4. **The approvals wait in the memory of the server.** Cloud Run gives no processor outside a request, so the check of `/health`, which Google asks every 5 minutes from several places, looks at what has waited long enough. It reads the memory only, and touches the database only when a notification has to leave: Neon still sleeps.
5. **A server that stops sends what it still holds**, a deployment included.
6. **The `publish` command of a batch does not wait**: it knows all of its approvals, so it sends one notification to each member at the end.

## Alternatives ruled out

- **Replacing the notification on the screen**: an iPhone would keep them all.
- **Sending the first at once, then nothing for an hour**: it would name one beer and hide the others.
- **Waiting until nothing of the member is left to check**: one photo that waits for its cutting out would hold everything back.
- **Asking Claude to send the notification at the end**: forgotten once, nobody is told, and the pages of the admin would still ring each time.
- **Cloud Tasks or Cloud Scheduler**: a route, a permission and a service more, for a message that can wait a few minutes.

## Consequences

- The thanks arrive about 10 to 15 minutes after the approval, even for a single beer.
- A server that crashes loses the notifications that wait. The app still shows the approvals.
- With two servers running, each holds its own approvals, so a member may receive two notifications.
- Without the check of `/health`, the approvals only leave when the server stops.
- The other notifications still leave during the request that causes them.

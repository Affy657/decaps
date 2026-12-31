# 0093 Uncap what is new when the app opens

- Status: Accepted
- Date: 2026-12-31

## Context

The admin approves a beer, a photo or a fact when its author is away. The approval gives XP and sends a notification, but the app then opened as if nothing had happened: the level had moved without a word. Adrien asked for a window that opens with the app and celebrates what changed, with the XP counting up.

## Decision

1. **A cap waits over the page**, with the number of new things. A tap makes it jump, and the foam brings the XP that counts up, the level that fills, the level and the ring gained, then what was approved and what the friends did. Adrien chose this version among three.
2. **What is new is what the bell has not shown yet**, see [0072](0072-notifications-in-the-app.md). Uncapping marks it as seen, so it plays once, on one device, and the bell, the red dot and the number on the icon go out with it. Closing the window before the cap jumps marks nothing: it comes back at the next opening. It opens once by opening: what arrives meanwhile waits until the member comes back to the app.
3. **The server sums it up**, with `GET /me/recap`: the new notifications, the XP of each one, and the level before and after. The rules of the XP stay in one place. The app only asks for it when the count of the bell is not zero.
4. **An approved change keeps its number of facts** with its notification, in `earned_facts`, because each fact gives XP and nothing else remembers it.
5. **It opens on the collection, the series, the friends and the profile only.** It never interrupts a scan, an entry or a page opened from a link. A strike is read first. One window opens at a time: the cap comes first when something is new, and the offer of the installation or of a passkey waits for a later opening, see [0090](0090-one-window-offers-to-install-the-app.md).

## Alternatives ruled out

- **The XP in large over the whole screen, or a receipt that prints itself**: drawn, and not chosen.
- **Remembering on the phone the last XP shown**: it would play again on each device, and could not say where the XP comes from.
- **Keeping a history of the XP**: it is computed on reading, see [0012](0012-computed-counters.md), and the notifications already hold what is new.

## Consequences

- An approval can also give a first color or a first style, when the admin fills them in. The recap counts the XP of the approval alone, so it can say a little less than what the level gained.
- A change approved before this version counts for one fact.
- A format or a code approved without a notification does not show.
- The page of the notifications no longer marks as new what the recap has shown.

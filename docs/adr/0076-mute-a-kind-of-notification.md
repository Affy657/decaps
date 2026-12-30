# 0076 Mute a kind of notification

- Status: Accepted
- Date: 2026-12-30

## Context

One switch in the settings turned every notification on or off, on the phone in hand. A member who found one kind too frequent could only lose them all. Adrien asked to mute them kind by kind, and chose one page with seven switches among three versions, see [0069](0069-adrien-chooses-each-screen.md).

## Decision

1. **A page of its own, `/app/settings/notifications`**, opened from one row of the settings and from the page of the notifications received. The switch of the phone comes first, then the seven kinds in two groups: your friends, your additions.
2. **A muted kind reaches no phone and stays in the bell.** Muting is about the noise, so nothing is lost, see [0072](0072-notifications-in-the-app.md).
3. **The choice belongs to the member**, on all their devices. The switch of the phone stays the one of the phone in hand, since the browser asks for it on each one.
4. **The server keeps what is muted, not what rings.** A kind added later rings for everybody, without touching a row.
5. **One row per member in `muted_notifications`**, created at the first choice and erased with the account. It is apart from `members` because a version that goes back may not know a kind: only this choice would then fail to be read, never the member.

## Alternatives ruled out

- **Five switches, with the three approvals together**, and **a sheet over the bell**: drawn, and not chosen.
- **A choice for each phone**: seven switches to set again on each device, for a need that nobody told.
- **Filtering on the phone**: a browser that receives a message must show a notification, so the choice has to hold before the sending.

## Consequences

- Each sending reads one more row.
- While the phone receives nothing, its page dims the seven switches.
- A trial from the blue flask says when its kind is muted, instead of leaving for nothing.

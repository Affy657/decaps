# 0069 Adrien chooses each screen among two or three versions

- Status: Accepted
- Date: 2026-12-30

## Context

The mockup step only covered a new screen that the approved mockup lacked. Any other change of a screen was drawn by Claude straight in the code, and Adrien saw it after the merge. On 2026-12-30, Adrien asked for a mockup step with two or three versions to choose from, as in Movie Picker, for everything that touches a screen.

## Decision

**A change that shows on a screen is drawn in two or three versions, and Adrien chooses one before the screen is coded.**

- It holds for every change started from that day, on a screen that exists already as much as on a new one.
- The versions differ in how the screen is organized, and keep the "Foam and caps" art direction. In a graphic redesign, their look differs too.
- The code of the screen waits for the answer. What every version needs alike, such as the API, goes on.
- The merge is still never asked: the choice comes before the code.

The steps, and the few changes that skip them, are in the `dev-feature` skill.

## Alternatives ruled out

- **One drawing to approve**: a yes or a no says little about what Adrien would have preferred.
- **Versions only when Claude sees an open choice**, the rule until now: Claude settled the choice alone too often.
- **Versions built in the app**, behind the blue flask: each one costs its code and its tests before anybody wants it.

## Consequences

- A change of a screen waits for Adrien. Another piece of work goes on in the meantime.
- The approved mockup remains the reference of the style until a redesign replaces it. It is never a reason to skip the choice.

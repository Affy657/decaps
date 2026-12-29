# 0050 A copy of the collection on the phone

- Status: Accepted
- Date: 2026-12-29

## Context

The app opens without a network, but the collection did not. In a bar or a shop where the phone barely connects, a member could not tell whether they already had a beer.

## Decision

The phone keeps a copy of the collection and of the profile, which opens the app. `shared/api/copies.ts` holds it, in the storage of the browser.

- **The copy only holds what the server said**: its last answer, then each change that it saved. A rating that did not leave the phone is never in it.
- **The app starts from the copy, then always reads the server**, even a minute later. So a slow network shows the collection at once, and nobody waits for an error first.
- **When the server cannot be read, the collection says so**, with the time of the last reading.
- **It is only for reading.** Adding a beer needs the network. A rating or a heart behaves as it does when the network drops in the middle of a visit: the screen says that it is not saved, and sends it if the network returns before the app closes.
- **It goes away with the member**: when they sign out, delete their account, or when the server answers that their session is closed.
- **A copy that this version cannot read is ignored.** A guard checks every field, and a field added to the collection without its check does not compile.
- A form that starts from the copy follows the server for everything that the member did not touch.

## Alternatives ruled out

- **The service worker answers in place of the API**: it would serve an old answer without the app knowing, and would not hear about a sign-out or a saved rating.
- **IndexedDB**: made for more data. 400 beers weigh a few hundred kilobytes, and the storage of the browser is already the one that a test case sets aside.
- **Sending later what was changed without a network**: two phones could contradict each other. To be judged once the beta shows the need.

## Consequences

- The photos are not in the copy. Those already seen are kept beside it, see [0053](0053-keep-what-was-seen-on-the-phone.md), and the drawing of the format takes the place of the others.
- A member who lost their phone closes its session from another device, but the copy stays until that phone reaches the server.

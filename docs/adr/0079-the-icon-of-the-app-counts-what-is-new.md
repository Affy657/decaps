# 0079 The icon of the app counts what is new

- Status: Accepted
- Date: 2026-12-30

## Context

Adrien asked for the small mark of a notification on the icon of the installed app. Each phone does it its own way:

- **Android** puts a dot on the icon by itself, as long as a notification waits in the status bar. A site cannot write a number there.
- **iPhone** shows the number that the app gives, once the member has allowed the notifications. While the app is closed, the number has to come with the message, and iOS 26 reads it at the top of the message, not beside its title.
- **Safari on a Mac** crashed on a message with a number, in 2025. Apple follows it outside of its public tracker, so nothing says that it is repaired.

## Decision

1. **The number is the one of the bell**, see [0072](0072-notifications-in-the-app.md). The server sends it with each notification, as `app_badge`. It is at least 1, because a trial from the blue flask leaves nothing in the list.
2. **The open app corrects it** each time the server counts the new notifications: when it opens, when it comes back, once they are seen. Signing out clears it.
3. **Once all are seen, the app also removes its notifications from the phone.** Otherwise Android would keep its dot on what the member has already read.
4. **What could be Safari on a Mac receives no number.** A session does not tell it from an iPad, which then waits for the app to open.

## Alternatives ruled out

- **Waking the app for each message on iPhone, to count there**: Apple can skip that step, and the number would be missing without a word.
- **Writing the number inside the notification too, for iOS 18**: that place is the one of the crash.

## Consequences

- A member who left the notifications off sees no mark on the icon, only the bell in the app.
- On iOS 16.4 to 18, the number only changes when the app is opened.
- Closing a notification on Android removes its dot, even when the bell still counts it.

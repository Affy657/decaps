# 0024 Notifications by web push, without a new secret

- Status: Accepted
- Date: 2026-12-25

## Context

Adrien asked for notifications, for example when somebody follows you, then added the approval of a beer. The app is a web page: on Android the browser receives them, and on iPhone only the app installed on the Home Screen does, since iOS 16.4. Every sender signs its messages with a key pair, and the public half is given to the phone when it subscribes.

## Decision

- **Standard web push, sent by our API**, straight to the service of the browser: Google, Apple, Mozilla or Microsoft. Each message is encrypted for the phone, and these services only carry it.
- **Three events: a new follower, an addition that is approved, and a friend who raises a glass to your new beer**, see [0028](0028-raise-a-glass-to-a-new-beer.md). A notification is about the member and never encourages drinking. [0031](0031-send-a-beer-to-a-friend.md) adds two more, about a beer that a friend sent, and [0062](0062-thank-who-completes-a-page.md) announces an accepted photo or fact.
- **An approval is announced once.** The addition remembers when it was, and only the approvals of the last day are announced: a version put back online never sends old news. Approvals that follow each other share one notification, see [0092](0092-one-notification-for-approvals-that-follow-each-other.md). The `publish` command of a batch sends it once its transaction is saved, so it needs the signing key on Adrien's computer.
- **Off until the member turns it on**, in the settings, because a phone only asks for the permission after a touch. The choice belongs to the device.
- **The signing key is derived from `Auth__EmailHashKey`**, under its own label. There is no new secret to create, to save or to lose.
- **A device hangs on its session.** Signing out, the end of a session and the deletion of the account erase it, without a rule of their own. The app also sends its address again each time it opens, because a browser may change it.
- **An address must belong to one of the four services**, in `https`. A member chooses the address that the API calls, so any other host would let them aim our server at another one.
- **The message leaves during the request that causes it**, except the one of an approval, for 2 seconds at most: Cloud Run gives no processor outside a request. A failure never breaks the follow. A device that its service no longer knows is erased.
- **The server writes the sentence**, in the language of the member. It is an exception to [0009](0009-several-languages-from-the-start.md), like the email of the code: an iPhone can show the message without starting the app, so without its texts. The message follows the declarative format of Apple for that reason.

## Alternatives ruled out

- **Firebase Cloud Messaging or OneSignal**: one more service that knows the members, for the same path to the phone.
- **A key pair of its own in Secret Manager**: one more action for Adrien, with no added safety, since a leak of `Auth__EmailHashKey` already requires starting over.
- **Emails**: we keep no address, and the free quota goes to the codes.
- **A queue and a worker**: useful for thousands of messages, not for one per follow or approval.
- **The beers of your friends**: many messages, and close to an invitation to drink.

## Consequences

- Changing `Auth__EmailHashKey`, already forbidden, would also cut every notification until each member turns them off and on again.
- The same gesture notifies once a day: a member who unfollows and follows again, or takes a cheer back and gives it again, sends nothing more. The table `sent_notifications` keeps who told whom for a day, in one statement, so that several requests at once send one message. Blocking a member stops their notifications, see [0056](0056-block-a-member.md).
- The cheers of one member replace each other on the screen, so that a friend who raises ten glasses in a row leaves one message.
- On an iPhone where the app is not installed, the row of the settings leads to the installation.
- A follow waits for the services of the devices, usually well under a second.
- The privacy page names the four services.

# 0044 An email about a new device, within a limit

- Status: Accepted
- Date: 2026-12-28

## Context

The settings list the signed-in devices, see [0040](0040-signed-in-devices.md), but nobody opens that list without a reason. The ticket asks for an email when a new device signs in. Two things stand in the way: the database only holds a hash of the address, and Resend gives 100 free emails a day for Décaps' and Movie Picker together.

## Decision

**A sign-in on a new device sends an email, when the member is still signed in on another one.**

- **No email for a sign-in with a passkey**: no address comes with it, see [0071](0071-sign-in-with-a-passkey.md).
- **No email for the first device**: at the creation of the account, and after signing out everywhere, there is nobody to warn elsewhere.
- **No email during the first day of the account**: this is when a member signs in everywhere, and an app installed on an iPhone does not share the session of Safari. On the day the beta opens, these emails would use up the limit.
- **No email for a browser that was already signed in**: it still holds the session of this member.
- **Three emails a day for a member, 10 for everyone.** They count apart from the 50 codes a day, so that an alert never keeps someone from signing in, and 40 emails stay for Movie Picker. Deleting an account does not give its emails back.
- **The email never stops the sign-in**: over the limit, when Resend fails or when it takes more than 5 seconds, the session opens all the same. The log says so, without the member or the address.
- **The address is never stored in clear text.** The person has just typed it for a code. For Google, it waits for the app to come back, within 2 minutes, encrypted with a key made from the single-use code, which the database does not hold. The exchange erases it, and the following night if nobody came for it.
- The email names the device, says what to do, leads to the list and says where it is in the app, because on an iPhone the link opens in Safari, where the member may be signed out. It shows no place and no time.

## Alternatives ruled out

- **A cookie that recognizes each device**, as on Movie Picker: Firebase Hosting only forwards the `__session` cookie to the API, and it would be one more identifier to keep.
- **A notification of the phone**: only for the members who turned them on.
- **Counting the alerts with the codes**: ten alerts would take ten sign-ins away.

## Consequences

- A member who signs out and in again on a phone, with a computer still signed in, receives an email about that phone.
- Someone who opens an account that is signed in nowhere triggers no email. The list shows them.
- The fourth alert of the day for a member and the eleventh for everyone do not leave. The list still shows the device.
- Someone who reads the mailbox of the member can delete the alert.
- A suspended member receives none.

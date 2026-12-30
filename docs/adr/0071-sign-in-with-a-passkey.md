# 0071 A member signs in with a passkey

- Status: Accepted
- Date: 2026-12-30

## Context

A member signs in with Google or with a code received by email, see [0008](0008-sign-in-handled-by-the-api.md). The code asks to leave the app and read an email, and only 50 leave each day. Adrien asks for a third way, with the fingerprint, the face or the code of the phone, as on Movie Picker.

A passkey is a pair of keys. The phone keeps the private one and only uses it after checking its owner. The server keeps the public one, which opens nothing if it leaks.

## Decision

**A member who has an account can create passkeys and sign in with them.** Google and the code by email stay, and nobody signs up with a passkey.

- **The phone checks its owner each time**, by fingerprint, face or code. An answer without this check is refused.
- **The passkey belongs to the phone or to its manager of passwords**, such as iCloud Keychain. The app does not offer to create it on another phone, so that whoever holds an unlocked phone for a minute does not leave with a key of their own.
- **The server gives a challenge valid for 5 minutes**, signed with a key made from `Auth__EmailHashKey`. It is written nowhere, so a visitor who asks for thousands of them does not fill the database.
- **An answer signs in once.** The passkey remembers when its last challenge was given, and refuses one that is not newer.
- **What we keep**: the identifier of the passkey, its public key, the manager that holds it, the type of device and the browser that created it, the day it was created and the day of its last use. Never the fingerprint nor the face, which do not leave the phone.
- **The phone receives the username** and an identifier drawn from the account with the same secret key. It never receives the email, which we do not have.
- **The app offers one after a sign-in with Google or an email code, once for each phone.** Whoever closes the offer creates one in the settings, next to the signed-in devices.
- **The phone remembers which of its own passkeys it used**, even once signed out, and never the one of another phone read through a QR code. The home then puts it first, and otherwise only leaves a small button for whoever created one elsewhere.
- **Ten passkeys at most** for a member, who can delete any of them. Deleting the account deletes them all.
- **A sign-in with a passkey sends no email about a new device**, against [0044](0044-email-about-a-new-device.md): the server only holds a hash of the address, and nobody has just typed it. The lists of the passkeys and of the devices show it.
- **The admin still asks for its second check**, see [0048](0048-second-check-for-the-admin.md).
- **`Fido2`, an open library, checks the signatures**: this code is not written by hand.

## Alternatives ruled out

- **Signing up with a passkey**: without an address, a lost phone would be a lost account.
- **A table of challenges**: one row for each call of an unknown visitor, and one more thing to erase at night.
- **An email when a passkey is created**: the address is only kept as a hash. The list in the settings shows it.
- **Naming a passkey by hand**: its manager or its device is enough to tell two of them apart.

## Consequences

- **A passkey belongs to the address of the site**, today `decaps.web.app`. When the app gets its own domain, the passkeys can follow if the new site keeps `decaps.web.app` as their owner, and if the old address keeps answering `/.well-known/webauthn` with the name of the new one. Chrome and Safari accept it, Firefox did not in January 2026, see [Related Origin Requests](https://web.dev/articles/webauthn-related-origin-requests). Otherwise each member creates theirs again.
- Changing `Auth__EmailHashKey` makes every passkey useless. The accounts are lost by then anyway, since their addresses are hashed with it.
- Two phones that share a passkey and answer at the same second may see one of them refused. Trying again is enough.
- An older version of the API, put back online, ignores the passkeys and keeps them.
- Someone who holds an open session can create a passkey, then sign in from their own device without any email. Closing the sessions does not delete it. The member finds it in the settings and deletes it there.

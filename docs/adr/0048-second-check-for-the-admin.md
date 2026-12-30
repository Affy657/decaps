# 0048 The admin asks for a second check

- Status: Accepted
- Date: 2026-12-28

## Context

The admin can suspend a member, delete a beer or take a photo down. Until now, an open session was enough: whoever holds the unlocked phone or the mailbox of an admin could do all of it. Adrien asks for one more proof, by an authenticator app, and not to be locked out if his phone is lost.

## Decision

**The admin opens with a code of six digits from an authenticator app, on top of the sign-in.**

- **The code opens the admin for 12 hours, on this device only.** The proof is written on the session, so it ends with it.
- **A sensitive action asks for a code of less than 15 minutes**: giving or taking back a strike, blocking or unblocking additions, deleting or merging beers, detaching a code, and replacing the key. The action goes on by itself once the code is typed.
- **The API decides, not the app.** Each admin route is closed unless it says otherwise. It answers `secondCheckNeeded`, and the app asks for the code.
- **The first setup needs only the session.** Until it is done, whoever holds the session of the admin could do it, so it is done as soon as the version is online.
- **Ten recovery codes, shown once.** Each opens the admin a single time, in place of a code of the app. Setting the key up again gives ten new ones and cancels the others. When the answer that holds them gets lost on the way, sending the code again gives ten others.
- **Five wrong codes in a row close the check for 15 minutes**, on all devices, even for the right code. A code already used is refused.
- **The key belongs to the address, not to the account.** Deleting the account and signing up again does not remove it.
- **The key is encrypted in the database**, with a key made from `Auth__EmailHashKey` and the address. The recovery codes are only kept as a hash.
- **The codes use SHA-256**, which the standard, RFC 6238, allows.

### When the phone is lost

1. A recovery code opens the admin, and "Refaire la configuration" ties it to the new phone.
2. Without the phone and without the codes, `forget-admin-keys` forgets the key, see the [hosting guide](../../infra/README.md#open-the-admin-again-without-the-phone). It takes the Google Cloud account, which has its own protection.

## Alternatives ruled out

- **A passkey**: it signs in, see [0071](0071-sign-in-with-a-passkey.md), so it would prove nothing more.
- **A code by email**: whoever holds the mailbox can already sign in. It would prove nothing more, and count in the 50 emails a day.
- **SHA-1, the usual choice of these apps**: our analyzers refuse it, and an exception would stay in the code for good.
- **Asking for a code at each action**: approving twenty beers would take twenty codes.

## Consequences

- **Microsoft Authenticator, Authy and Duo do not work**: they ignore SHA-256 and show wrong codes. Google Authenticator, Bitwarden, Aegis and Proton Authenticator do. The setup screen says so, and asks for a first code before it keeps the key.
- Changing `Auth__EmailHashKey` makes the key unreadable. `forget-admin-keys` is then the way back in.
- Someone who holds the session of the admin can keep the check closed with wrong codes, 15 minutes at a time, and has about one chance in 700 a day of guessing a right one. Disconnecting the other devices, in the settings, ends that session. The settings do not ask for the second check.
- An older version of the API, put back online, asks for no code. The key stays in the database for the next version.
- The journeys forget the key of the local admin, then set it up again.

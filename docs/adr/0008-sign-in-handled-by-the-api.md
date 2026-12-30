# 0008 Google or an email code, with a session handled by the API

- Status: Accepted
- Date: 2026-12-24

## Context

A sign-in link received by email opens in Safari, not in the app installed on an iPhone. Firebase Auth would then only be used to make tokens.

## Decision

Two ways to sign in: Google, or a 6-digit code sent by Resend. The session is stored in the database, and the phone only carries a `__session` cookie the page cannot read.

For Google, the return goes through a **single-use code**, which the app exchanges for its session. Only the screen that started the sign-in can exchange it. This path works whatever the address of the API.

The email code follows the same rule since 2026-12-30: **it belongs to the screen that asked for it**, which keeps a random key and sends only its hash. Its attempts and the limits on asking are counted for each screen and each network, so that what happens elsewhere never takes the code of someone who is signing in. The key is optional in the contract, because a version of the app that is still open does not send it: its codes then stay apart from those that have one.

## Alternatives ruled out

- **Firebase Auth**: one more service, with no benefit here.
- **Password**: to store, to reset, to protect.
- **Token kept by the front end**: readable by a script on the page, and impossible to cancel immediately.

## Consequences

- On iPhone, Google opens in another window and may not come back to the app. The email code does not have this flaw.
- Without a verified domain name, Resend only writes to the address of the account. Until Décaps' has its own, the codes leave from `decaps@movie-picker.fr`, a domain already verified on the same account.

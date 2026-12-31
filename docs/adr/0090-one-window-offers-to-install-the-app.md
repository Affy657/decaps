# 0090 One window offers to install the app

- Status: Accepted
- Date: 2026-12-31

## Context

The installation was only behind a row of the settings and a button after the first beer. Adrien asked for a window that pushes people to install the app.

A page never installs itself. Android lets it open its own window, after a touch, once Chrome has sent `beforeinstallprompt`. An iPhone lets it do nothing: the member goes through the share menu. The app installed on an iPhone does not share what Safari keeps, so an invitation could stay behind.

## Decision

- **The window comes after the sign-in**, on the collection, once the tour is over, on a phone only. Adrien chose the large window with the drawing of a phone, among three versions.
- **"Installer" opens the window of Android.** Where the page cannot install, the button leads to the steps.
- **Closed, it comes back a single time, a week later.** Accepted, it never does. It stays away from the installed app and from the browsers of other apps, see [0088](0088-a-page-leads-out-of-the-browsers-of-other-apps.md).
- **One offer at a time.** The passkey of [0071](0071-sign-in-with-a-passkey.md) waits for a later opening, and a strike speaks before both.

## Alternatives ruled out

- **A sheet from the bottom, or a small card above the bar**: closed by habit, or ignored.
- **Before the sign-up**: the app installed on an iPhone could lose the invitation.
- **At each opening until it is installed**: an iPhone never says that the app is installed, so Safari would ask forever.

## Consequences

- Someone who installed the app on an iPhone and opens Safari a week later sees the window one more time.
- The row of the settings stays for whoever changes their mind.

# 0040 A member sees and closes their sessions

- Status: Accepted
- Date: 2026-12-28

## Context

A session lasts 180 days, see [0008](0008-sign-in-handled-by-the-api.md). A member who lost a phone, or who signed in on the computer of a friend, had no way to close it. The database could already close a session at once, but nothing told one session from another.

## Decision

**The settings list the open sessions, and close any of them.** The app does not offer it for the current one, which has "Sign out". From two other devices on, one button closes them all at once.

- **Four facts per session**: the type of device, the browser, the day it was opened and the day of the last visit. The API reads the first two in the `User-Agent` header, keeps two codes and forgets the header.
- **No address, no place, no hour of a visit.** They would help little and tell where a member goes.
- **The last visit is written once a day**, so that reading a page does not write in the database.
- **Ten sessions at most.** An eleventh closes the one whose last day of use is the oldest, so that the list stays readable.
- **The public identifier of a session** comes from a hash of its hash. It opens nothing.
- **Closing a session erases its notification address too**, since `devices` depends on it.
- **An iPad says that it is a Mac**, so Safari on macOS is shown as "Mac or iPad".

## Alternatives ruled out

- **The name of the model**: Safari does not give it, and Chrome hides it.
- **A place found from the IP address**: often wrong on a mobile network, and one more kind of data to protect.
- **A session table apart for the display**: the session already lives and dies at the right time.

## Consequences

- Two similar phones look the same, except for their dates.
- A session opened before this change has no device until its next visit.
- The day of a visit is the one in UTC, so a visit just after midnight in France counts for the day before.
- A stolen cookie shares the line of the device it comes from. Disconnecting that device stops both.
- A session closed from afar answers 401 at its next request, and the app goes back to the home.

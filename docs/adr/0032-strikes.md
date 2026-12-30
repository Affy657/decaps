# 0032 Strikes for abuse

- Status: Accepted
- Date: 2026-12-28

## Context

A member can add a fake beer, send a photo of anything, write something offensive or report people for nothing. The admin could only refuse an addition or block all of them by hand, and the member never knew why. Adrien asked for strikes, and approved this system on 2026-12-25.

## Decision

The admin gives a **strike**, always by hand, for one of five reasons: a fake beer, false information, an off-topic photo, offensive content or abusive reports.

- The first strike warns. The second blocks the additions to the catalog for 30 days, and with them the changes suggested to a beer and the disputed codes. The third suspends the account.
- A serious case suspends the account at the first strike, when the admin asks for it.
- A strike expires after 6 months. What it caused goes on until its own end.
- The admin can take a strike back at any time, and what it caused stops.
- An honest mistake does not earn one: refusing an addition or a suggested change gives none unless the admin chooses a reason.
- The admin cannot receive one. Reaching the [limit of new beers](0028-limit-new-beers.md) never gives one.
- A report stays with the admin until they answer it, even when the member changes the content meanwhile. The admin can then give a strike to the member, or to those who reported for nothing, still without seeing their names.
- The app tells the member when they open it, with the reason, the beer and what it changes, until they say that they understood. No other member sees it.

A **suspended** member is hidden from everyone and receives no notification. The app only shows them the reason, the date when the account goes, and how to write to the admin, to sign out or to delete the account. The API refuses them everything else. After 30 days, the night deletes the account for good.

An account deleted during its suspension, by the night or by the member, leaves an **exclusion**: the hash of the email address, kept for one year, which refuses a new sign-up. The variants of the address that lead to the same mailbox, with a `+tag` or, for Gmail, other dots, are refused too, from the suspension on. It is the hash that already finds a member when they sign in, so the address itself is still never stored.

The steps are written once, in `Standing`, from the dates of the strikes. The end of the block and the date of the suspension are also kept on the member, so that a request reads one row only. They are computed again under a lock on the member each time a strike is given or taken back.

A strike has an identifier chosen by the app, or the one of the refused addition or change, so that a request sent twice gives one strike.

## Alternatives ruled out

- **Forgetting a report once the content is gone**: changing a photo for a few hours was enough to escape.
- **An automatic strike** when an addition is refused: most refusals are honest mistakes.
- **Deleting the account at once at the third one**: a mistake of the admin could not be repaired.
- **Letting a suspended member read the app**: they would still see what the others write, and the suspension would only be a block.

## Consequences

- An expired strike stays 30 more days, because the rank of the next ones depends on it, then the night erases it.
- A member with one or two strikes who deletes their account loses them with it, and their whole collection too. They can sign up again.
- A suspended member who never opens the app is not told: no address is kept to write to them. The queue of the admin lists the suspended accounts with the date when they go.
- Anyone can still sign up with another address. The invitation of the beta limits it.

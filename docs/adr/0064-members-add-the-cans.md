# 0064 Members add the cans that are not beers

- Status: Accepted, completed by [0089](0089-a-can-written-ahead-is-found-by-its-first-scan.md)
- Date: 2026-12-29

## Context

[0059](0059-cans-that-are-not-beers.md) gave the cans of energy drinks a shelf of their own, without a single real can in the catalog. Adrien chose between about fifteen cans prepared by Claude and cans added by the members, that he checks. He chose the members: every can can enter, with its photo.

The app can never tell what an unknown code is. A scan of an energy drink opens the same screen as an unknown beer.

## Decision

- **One way in for every unknown code.** The member takes the photo, then the entry asks "Bière" or "Boisson énergisante". A code that starts like the long ones of Red Bull chooses the energy drink by itself, and the member can change it.
- **The can joins the shelf of the member at once**, with their photo, a rating and a heart. The joke shows at this moment.
- **An `ExtraAddition` keeps what the member sent**, in a table of its own. An addition of a beer gives XP and counts on the profile, and the version before this one erases the photo of an addition without a beer.
- **The admin checks each can**: they correct the name and the format, give a photo of the catalog if they have one, then approve or reject, with a strike or not.
- **Beers and cans share the 30 additions a day, the block of the additions and the strikes.** Someone who makes up cans is stopped like someone who makes up beers.
- **The photo of the member is shown to them and to the admin only**, until a photo of the catalog takes its place. Another member who scans the same can gets its name and a drawing.
- **A rejected can leaves every shelf** and its code becomes unknown again.

## Alternatives ruled out

- **About fifteen cans prepared by Claude**: nothing for the other cans.
- **Asking "beer or not?" before the photo**: one more screen for every unknown beer, which is the common case.
- **Collecting the can only once it is checked**: the member would leave with nothing, and might scan it again.

## Consequences

- An installed app that has not updated yet does not know the choice: it sends the can as a beer, and the admin rejects it.
- The limit on new beers closes the entry for every unknown code, a can included: nothing tells them apart before the photo. A can already in the catalog still opens.
- Neither the approval nor the rejection of a can sends a notification, and the page of the additions of a member lists their beers only. The admin sees both.
- An approval is final: no screen corrects or removes a can afterwards.
- The same can sold under two codes makes two entries, and the admin cannot merge them yet.

# 0061 A right fact earns XP once, and the page thanks its author

- Status: Accepted
- Date: 2026-12-29

## Context

Adding a beer earned much more than making its page right. An accepted correction gave 5 XP whatever it held, the member never knew that it was accepted, and nobody saw who had completed a page. With [0058](0058-ask-for-one-missing-fact.md), the app now asks for one fact at a time, so a member who answers three times before the check earned less than one who answered between two checks.

## Decision

- **Each accepted fact earns 5 XP, when the admin accepts it.** Sending earns nothing, and a wrong fact earns nothing.
- **A fact earns once.** The same field of the same beer never pays the same member twice, and a value already accepted from a member pays nobody else. The number is counted at the approval and kept with the request, because an old approval cannot be counted again once the page has changed. It is the exception to [0012](0012-computed-counters.md): the XP itself is still computed on read.
- **The approvals of before keep their 5 XP**, whatever the number of facts in them.
- **The member is told**, with a notification: "Your photo of Pipeau is in the catalog, thank you" when the page shows a photo, "is approved" while the photo is still to publish, and one sentence for the facts of a request, even when only some are accepted. It is announced once, so a photo approved before its publication gets no second message, like an addition, see [0024](0024-notifications-by-web-push.md).
- **The page of a beer ends with "Completed by Lucas"**, for the members only. It names who sent a fact that is still on the page, or a photo of a format that the catalog now shows. Beyond three names, it shows two and a count. A suspended member is not named, nor a member behind a block, see [0056](0056-block-a-member.md). Nobody is named to a reader who cannot see the beer yet, see [0060](0060-hide-the-name-of-an-unchecked-beer.md).
- **No ranking of the contributors**: the page thanks, it does not compare.

## Alternatives ruled out

- **XP for each request, as before**: it pays the way of sending rather than the number of right facts.
- **Naming everybody who ever changed the page**: a replaced value would still be signed.
- **An optional signature**: one more setting, for a username that the members of the app already see.

## Consequences

- The name leaves the page with the account, and when the admin or another member replaces the value.
- The catalog does not remember which photo it cut out. Two members whose photos of the same format are both accepted are both named, and a photo replaced by the admin keeps the name of the member who sent one.
- A right fact is paid and named even when the page got the same value in the meantime.
- A beer corrected by the admin alone names nobody.

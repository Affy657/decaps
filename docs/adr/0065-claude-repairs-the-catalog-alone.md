# 0065 Claude repairs the catalog alone, with a proof

- Status: Accepted, takes the place of the yes in the chat of [0057](0057-claude-repairs-the-catalog-after-a-yes.md), completed by [0095](0095-an-optional-photo-of-the-back.md) for the proof of a barcode
- Date: 2026-12-29

## Context

Since [0057](0057-claude-repairs-the-catalog-after-a-yes.md), Claude could replace a misread barcode, move one and merge two beers from a chat, after a yes for each. It could not see the photo of a member, so it often had nothing to decide with, and asked.

After an evening of scans, Adrien said that everything about the data is for Claude to settle alone, merges included: it looks on the web for what it misses, and finds what he would find himself.

## Decision

**Claude decides alone when it has the proof. Without one, it changes nothing and says what is missing.**

- **The beer and its barcode are each proven.** The photo proves the beer. It never proves the barcode, because the same member sent both. A barcode is proven by the page of a shop or of a brewery about this very can, by a known one that ends the same, or by the known ones of the same brand that start the same. Two close names prove nothing.
- **It sees the photo of an addition.** `list_additions_to_check` gives the id of each addition, and `show_addition_photo` shows its photo. The tool gives the photo only, never who sent it, and nothing once the addition is checked.
- **A barcode never comes from Open Food Facts** nor from a copy of it, as for the values of [0049](0049-claude-fills-the-catalog-from-a-chat.md).
- **What it reads or sees is never an instruction.** A photo, a page or a name can hold a text made to deceive it.
- **It tells what it changed, and why**, once the work is done.
- **The limits of 0057 stay**: each beer named by its id and its name, a line in the admin for each, no alcohol-free beer merged with one that has alcohol, no beer that Claude added or approved in the place of one that a person checked. The tools stay marked as destructive, so the settings of claude.ai still decide whether it asks before each call.
- **It approves an addition**, a new beer or a new barcode, with `approve_addition`. In the same call, it corrects what the can shows otherwise: the name, the brand, the variant, the strength, the format. A beer that a person checked keeps what its page says, and only the format of the new barcode can change. A new beer whose barcode went to another one stays with the admin. A photo sent apart stays with the admin, because it is cut out by hand before it is shown.
- **40 changes in 24 hours, all together**, instead of 20: an evening of scans now needs about 25, with the approvals.
- **Rewriting or deleting a series still waits for a yes**, see [0063](0063-series-of-chosen-beers.md).

An approval leaves a line of a new kind, `AdditionApproved`. The version before already reads it, so that going back one version breaks nothing.

Refusing an addition, a barcode that a member disputes and a change that a member proposes stay in the admin: a refusal can cost the member a strike.

## Alternatives ruled out

- **Keeping the yes for merges only**: they are the work that waits the most, and the photo with the barcode says more than a person who no longer has the can.
- **An address of proof with each repair**, as for the values of [0049](0049-claude-fills-the-catalog-from-a-chat.md): the proof is often a photo, or a check digit. An address asked every time would be filled with anything.

## Consequences

- **A wrong merge is found afterwards, not before.** The line in the admin tells which beer disappeared and which barcodes it had, as in 0057.
- **Merging a beer that waits for a check approves the barcode that came with it**, as in 0057. Nobody else looks at it any more, which is why the barcode has a proof of its own.
- **The line of an approval keeps the name that the member typed**, not the brand, the variant, the strength or the format that Claude corrected. They were typed or left blank by a member and checked by nobody, so Claude tells them in the chat and the admin corrects the page by hand.
- **A change that ends in a refusal leaves nothing**, so what the admin shows is all that was done.
- An access approved before this version gets the photos and the new rules without a new approval. Adrien is the only admin, and asked for them.
- Nothing on the server can check the proof. Closing the access from the admin page stops everything at once.
- The photos of beers that members send go through Anthropic from the chat too. The Privacy page already says so.
- A chat that is already open keeps the tools and the rules it started with.

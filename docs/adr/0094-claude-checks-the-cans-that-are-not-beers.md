# 0094 Claude checks the cans that are not beers

- Status: Accepted, extends [0065](0065-claude-repairs-the-catalog-alone.md) to the cans of [0064](0064-members-add-the-cans.md)
- Date: 2026-12-31

## Context

Since [0065](0065-claude-repairs-the-catalog-alone.md), Claude checks alone the beers that members add. The cans of energy drinks wait in a queue of their own, that only the admin sees. On the first evening of the beta, Claude had to open the browser of Adrien to look at them. Adrien allowed Claude to list them, see their photo, approve them and correct them, even once they are approved.

## Decision

- **The cans have tools of their own**: `list_extras_to_check`, `show_extra_photo` and `approve_extra` for what waits, `list_extras` and `correct_extra` for the whole shelf. A can has no brand, no strength and no brewery, so the tools of the beers would ask for what it does not have.
- **The rules of 0065 hold**: the can and its barcode are each proven, the member who sent it is never named, the photo is no longer given once the can is checked, and the can is named by the id of its addition and by its name.
- **The approval corrects the name and the format** in the same call. What is left out stays as it is.
- **The approvals of cans count in the 40 changes of a day**, and leave the same line in the admin as the one of a beer, `AdditionApproved`, without a page to open.
- **A refusal stays with the admin**, because it can cost the member a strike.
- **A can already checked is corrected too**, its name and its format, those that we wrote ahead included. A can that waits is corrected by its approval only, so that nobody approves by accident.
- **The line of a correction is of a new kind, `ExtraCorrected`, and came in two versions.** The first one only reads it, and the next one writes it, so that going back one version breaks nothing.
- **`list_extras` gives the barcodes of every can.** The known ones of a brand start the same, which helps to prove a new one.

## Alternatives ruled out

- **Listing the cans with the beers**, in `list_additions_to_check`: their ids are not of the same kind, and half of the fields would be empty.
- **A line of a new kind for the approval of a can**: the version before could not read it, for a difference that nobody needs.

## Consequences

- The admin gives a can its catalog photo from the page where it waits. Once Claude approved it, no page of the admin shows it any more, as after an approval by hand, see 0064.
- A chat that is already open may keep the tools it started with.

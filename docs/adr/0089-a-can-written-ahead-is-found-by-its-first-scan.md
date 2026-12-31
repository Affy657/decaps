# 0089 A can written ahead is found by its first scan

- Status: Accepted, completes [0064](0064-members-add-the-cans.md) and extends [0074](0074-a-beer-written-ahead-is-found-by-its-first-scan.md) to the cans that are not beers
- Date: 2026-12-31

## Context

[0064](0064-members-add-the-cans.md) left every can to the members, and a can that was already in the database opened at once with a drawing. Adrien then asked for the special editions of Red Bull to be entered by hand, like the beers of [0038](0038-common-beers-from-public-sources.md): they exist, without a picture, and wait for someone to scan them for the first time.

## Decision

1. **A can that we write without having seen it is marked**, `is_written_ahead`, by the loader in production and by any script that enters one. The mark never leaves.
2. **It is to find** as long as it has no catalog photo, nobody has it, and no addition brings it. This is computed on read, as for a beer.
3. **While it is to find, its code answers `unknownCode`**: same photo, same name, same format, same limit of additions, same refusal for a blocked member.
4. **What the member sends is filed under the can that we wrote**, with our name and their format. No second entry is born.
5. **The barcode decides that it is a can, not the choice of the member.** Someone who leaves "Bière" selected gets the can on the shelf of the cans all the same.
6. **The admin sees the typed name next to ours** when they differ. A name far from ours means a wrong barcode.
7. **A refusal erases the photo only.** The can stays in the catalog and on the shelf of the member, who may have it for real. A can that a member created still leaves every shelf, as 0064 says.

## Alternatives ruled out

- **Showing the can with its drawing at the first scan**: nobody would ever send its photo.
- **Removing the entry at a refusal, as for a can made up by a member**: one blurry photo would lose what we wrote.
- **Refusing a can sent as a beer**: the member would do it all again for one wrong button.

## Consequences

- Nothing in the app lists the cans left to find: they only show once someone has them.
- The next member who scans it sees an ordinary can, even while the photo waits for its check.
- A member whose photo was refused keeps the can with its drawing. The can is to find again only once nobody has it.
- Going back to the version before this one is safe: it shows the can at once, with its drawing.

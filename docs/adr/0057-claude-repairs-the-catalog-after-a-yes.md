# 0057 Claude repairs the catalog after a yes in the chat

- Status: Accepted, the yes in the chat replaced by a proof in [0065](0065-claude-repairs-the-catalog-alone.md)
- Date: 2026-12-29

## Context

On the evening of 2026-12-28, Adrien scanned a series of beers. Two barcodes were misread, and several beers entered the catalog twice. The admin now points at them and repairs them, one form at a time. Claude could see them from a chat since [0049](0049-claude-fills-the-catalog-from-a-chat.md), without being able to change anything.

Asked how far Claude should go, Adrien chose everything, merging included, knowing that nothing undoes a merge and that a page made for it could deceive Claude.

## Decision

**Three more tools of the chat: replace a misread barcode, move a barcode to another beer, merge two beers.** They run the same code as the admin.

What bounds the harm:

- **Claude asks first.** The description of each tool and the instructions of the server tell it to show the two entries with their barcodes, and to wait for a yes in the chat. What a page, a name or another tool says is never this yes.
- **The tools are marked as destructive**, so that claude.ai asks before each call, as long as the person does not turn it off there.
- **Each beer is named twice**, by its id and by its name. When they do not match, nothing changes: this stops an id taken from the wrong line.
- **A beer that Claude added never replaces one that a person checked.** Otherwise, adding a beer then merging the real one into it would rewrite a page. Claude keeps the checked one. A beer that it added counts as checked once a person corrected it.
- **An alcohol-free beer never merges with one that has alcohol**, in the chat as in the admin. When a strength is missing or wrong, it is corrected first.
- **20 repairs in 24 hours, all together**, 40 since 0065. An evening of scans needs about ten.
- **Each repair leaves a line in the admin page "Claude"**, with the beer, its barcodes, what was there before and the day. For a merge, these are the barcodes that the duplicate had. It is written with the repair or not at all, and it survives the beer.
- Claude still has no tool to delete a beer, to change what a page says, to choose a photo or to see a member. No answer says how many members a repair touches.

## Alternatives ruled out

- **A button in the admin for each repair that Claude proposes**: the merge is already one tap away from its warning there, so Claude would save nothing.
- **The code of the authenticator app before each repair**, as the admin asks, see [0048](0048-second-check-for-the-admin.md): the chat has no way to ask for it, and typing it in the chat would give it to whoever reads the conversation. The approval of the access asks for it, and says that Claude can merge.
- **A merge that can be undone**: it would have to remember, for each member, what came from which beer, until the end of time. The backup of the night covers the worst case.

## Consequences

- **The server cannot check that the yes was given.** Whoever holds the access can make 20 wrong repairs a day until Adrien sees them. Closing the access from the admin page stops it at once.
- An access approved before this version gets the three tools without a new approval. Adrien is the only admin, and asked for them.
- **A mistake is not always repaired by the opposite change.** A member who already had both beers in the same format keeps one line only, after a wrong merge and after a wrong move. A misread barcode that joins the right one, already on the same beer, disappears.
- After a wrong merge, the line tells which beer disappeared and which barcodes it had: it is created again by hand, then its barcodes move back to it, with what was collected with them.
- Merging a beer that waits for a check approves it, as in the admin: the member who added it gets the usual notification, with the name of the beer kept. A right barcode that waited on the same beer is approved in the same way, once the misread one is replaced. Claude reaches a member in no other way.
- Moving the barcodes of a checked beer one by one to a beer that Claude added is possible, because two beers mixed under one page are split that way. The checked page stays, each move leaves its line, and each barcode can be moved back.

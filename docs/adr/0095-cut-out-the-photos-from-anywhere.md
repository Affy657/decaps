# 0095 The photos are cut out from anywhere

- Status: Accepted, completes [0065](0065-claude-repairs-the-catalog-alone.md) and [0087](0087-ask-for-another-photo.md)
- Date: 2026-12-31

## Context

The photos of the members waited for the computer of Adrien. The cutout model was there, and only a command with the secrets of production could read a photo, publish it or ask for another one. When this computer was off, a new beer stayed without a photo, and the author of a bad one learned nothing.

The cutout itself runs anywhere. The model is a public file of 224 MB, and an online session gave the same verdicts as the computer on four photos of the same evening, in 17 seconds each. What was missing is a way to the photos that needs no secret.

## Decision

- **Claude reaches the photos through the access that it already has**, at `/api/mcp`, see [0049](0049-claude-fills-the-catalog-from-a-chat.md). Three tools join it: `open_photos_to_cut_out`, `publish_cut_out` and `ask_for_another_photo`.
- **The files do not go through the chat.** `open_photos_to_cut_out` writes a list in the private bucket and gives one link to it. The list holds, for each photo, a signed link to read it and two to send back the cutout. All of them close after an hour.
- **`tools/cut-out` does the rest with `--link`**: it downloads the photos, cuts them out, sends back the good ones, and leaves the sheet to look at. It downloads the model once, and refuses another file than the one that we tried.
- **What is sent back is not published.** It waits under a name that starts with `cut-out-`, that nobody can read from the app, until `publish_cut_out` names the photo and its beer. The API checks the file as it does for any catalog photo. The bucket erases what starts with this name after a day.
- **Publishing approves an addition that only brought a photo**, tells its author, and leaves a line in the admin. A new beer or a new barcode is settled before, by the tools of 0065: its photo only appears once the beer is approved.
- **An addition approved by its photo counts in the 40 changes of a day**, and nothing is published beyond them.
- **The API signs the links in its own name**, with a role that holds `iam.serviceAccounts.signBlob` alone, on its own account. No key is written anywhere.

## Alternatives ruled out

- **A job on Google Cloud that cuts out each photo as it comes**: it needs a machine with several gigabytes of memory and an image that holds the model, and somebody still has to look at the result.
- **A workflow on GitHub**: it would need a right on the photos, and the sheet of a private photo would stay in a public repository.
- **The photos in the answers of the tools**: a chat pays for every byte that it reads, and cannot send a file back.
- **The secrets of production in an online session**: everything that the session runs could read them.

## Consequences

- Whoever holds the link of a batch reads its photos for an hour. It is never written in a page, a commit or a pull request.
- A photo already published, or already asked again, no longer appears in the list. One that a member suggests for a format that has a photo appears there until it is checked, see [0096](0096-members-suggest-a-better-photo.md).
- The photo of an addition approved before leaves no line in the admin when it is published. The beer shows it.
- When two members sent a photo of the same format, publishing one leaves the other in the list, as one that would replace it, if it only brings a photo and still waits for a check.
- The photo of a can that is not a beer cannot be asked again: only a beer has this mark, see 0087.
- The cutout needs 7 GB of free memory. Nothing else heavy, such as `pnpm dev`, runs beside it in an online session.
- `pnpm run photos` stays for the photos of Adrien, and for what the tools do not do, such as a logo.

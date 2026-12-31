# 0096 Members suggest a better photo of a beer

- Status: Accepted
- Date: 2026-12-31

## Context

A member could only photograph a format without any photo, see [0046](0046-ask-members-for-missing-photos.md), or one whose photo was to take again, see [0087](0087-ask-for-another-photo.md). A photo that is only average stayed for good, and a member who noticed that their own photo was poor had to wait for us to ask for another one.

Adrien asked that a member who changes the facts of a beer can also suggest a better photo.

## Decision

- **"Photo" is one of the choices of "Suggest a change"**, beside the name, the color, the style and the strength. Adrien chose this version among three: everything leaves at once, and the current photo stays in sight above the new one.
- **The photo is for the format that the member was looking at**, and only for a format of their collection.
- **The current photo stays until ours is ready.** The new one goes through the queue of the photos like the others, and replaces the current one when `publish` puts the cut-out photo online.
- **The last photo of a member wins.** When the catalog has none, they see the last one that they sent.
- **The 5 XP are paid once for each beer and format**, so that sending again and again earns nothing. The next approved photos thank the member without XP.
- **The same picture sent twice is kept once.** The app sends the photo, then the other changes. When the second part fails, trying again is harmless.
- The admin sees the current photo beside the new one. In a chat, `list_additions_to_check` and `open_photos_to_cut_out` list the new photo and say that it replaces one, see [0095](0095-cut-out-the-photos-from-anywhere.md).
- The limits do not change: the photo counts in the additions of a day, and a member whose additions are blocked cannot send one.

## Alternatives ruled out

- **A label on the photo of the form**: it hides the bottom of the picture, and the new photo takes the place of the current one, so nobody can compare them.
- **A button in the menu of the beer**: a fifth button there, apart from the other changes.
- **Showing the new photo at once to its author**: they would lose a clean cut-out photo for a raw one.

## Consequences

- A new photo that cannot be cut out is settled without a word, since the format still has its current photo. The members whose photo was accepted before keep their thanks on the page of the beer.
- The photo and the facts of one sending reach the admin in two queues.
- When the admin approves a photo in the app before its cut-out version is online, the notification says that it is in the catalog, because the beer already shows a photo there.
- A former version of the API, put back online, refuses nothing: it answers that the photo is sent and does not keep it.

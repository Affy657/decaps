# 0086 A photo that cannot be cut out is taken again

- Status: Accepted
- Date: 2026-12-31

## Context

A member who sends a photo sees it on their own page of the beer, and the others see it once it is cut out, see [0046](0046-ask-members-for-missing-photos.md). Many photos cannot be cut out: too dark, blurred, or with a hand in front. Until now such a photo stayed forever where it was. Nobody else saw it, yet it counted as sent, so the app asked neither its author nor anyone else for a better one.

Adrien asked for two things: a beer whose photo is not good enough counts as a beer without a photo, and its author learns it on the page of the beer and can send another one.

## Decision

- `publish` takes a list of formats whose photos are to take again, `retakes`. `is_photo_to_retake` marks every photo that members sent of this format until then.
- **For everyone, the format misses its photo again.** Each member who owns it is offered to take it, until one of them sends a new one.
- **The author keeps seeing their own photo**, with a label on it, "À reprendre". It opens a sheet that says why, and leads to the camera. Adrien chose this version among three.
- The mark only speaks of the photo. A new beer or a new code that came with it is checked as before, and keeps its XP. An addition that only brought a photo is settled: it earns nothing, and does not count as a refusal, since the member did nothing wrong.
- The contract does not change: a format that has a photo of the member and still misses one is a format to take again.

## Alternatives ruled out

- **Rejecting the photo**: it is erased the following night, and the author finds an empty frame without a word. It also stays a refusal in what the admin reads about the member.
- **A line above the opinion, or a strip under the photo**: both move the page down for a detail. The label stays on what it speaks of.
- **A button in the admin**: the cutout says which photos fail, on the computer that prepares the batch, so the list is already there.

## Consequences

- The next batch writes its refused photos in `retakes`, see the `photo-batch` skill.
- A former version of the API, put back online, reads a photo that is only a photo and to take again as a rejected one, and erases its file the following night. The beer stays in the collection.
- Nothing tells the member outside of the page of the beer: no notification leaves.

# 0058 The page of a beer says what it misses, and a scan asks for one fact

- Status: Accepted
- Date: 2026-12-29

## Context

Many pages of the catalog arrive almost empty. A member can already suggest a change, from a menu, and [0046](0046-ask-members-for-missing-photos.md) asks for the photo. Nothing showed that the strength, the color or the style was missing, nor asked for it when the member holds the beer.

## Decision

- **The page of a beer in the collection lists what it misses**: its strength, its color, its style and its photo. Each one opens the right field, with nothing else to fill. The photo is the one of the format on screen, see [0055](0055-one-photo-per-format.md).
- **`awaitedFields` comes from the API with each owned beer**, next to `missingPhotos`. A field leaves the list as soon as any member has sent it, and comes back if the admin rejects it. A member whose additions are blocked is asked nothing.
- **After an addition, the same screen shows one missing thing at most**, the strength first, then the color, the style and the photo. It is a line that can be left alone, never a step before or after the addition, see [0054](0054-one-press-adds-the-beer-and-its-opinion.md). The member who has just written the page of an unknown beer is only asked for a photo when there is none.
- **An answer is a suggested change like the others.** The admin checks it, and it earns its XP only once accepted.
- **The warning about strikes comes before the first of these answers only**, then the phone remembers it. "Suggest a change", which can rewrite a page that is right, keeps it each time.

## Alternatives ruled out

- **Asking all that is missing at once after a scan**: a form at the moment when the member enjoys the new beer.
- **Sending a color as soon as it is pressed**: a slip of the thumb would give work to the admin.
- **Asking on a beer that the member does not have**: they cannot read its label.

## Consequences

- Two members who open the same question before either has answered can both send a value. The admin sees both.
- The copy of the collection kept on the phone misses the new field after the update, so it is read again once from the server.

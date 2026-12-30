# 0054 One press adds the beer and its opinion

- Status: Accepted, completed by [0081](0081-the-celebration-comes-with-the-scan.md)
- Date: 2026-12-29

## Context

After a scan, a member looked at the beer, touched "Ajouter à ma collection", then rated it once the celebration was over. Everything was on one screen, but it still felt like two steps. Adrien asked for a single one: the stars, the taste and the XP are there as soon as the beer is, and one button saves them all.

## Decision

The screen of a scanned beer is complete before anything is added.

- `GET /codes/{gtin}` still writes nothing. It also says what the addition would bring: the XP, the first times and the current level.
- `POST /me/scans` takes an optional `opinion`: rating, heart and taste. The beer and its opinion are saved in the same write, or not at all.
- The phone sends the opinion only when the member touched it. A new format of a beer already rated therefore never erases its rating.
- A code without a format asks for it on that screen, before the button.
- A limit, a failure or a lost network keeps the opinion on the screen, and the next try sends it.
- The 20 XP of a beer that nobody has stayed a surprise, announced after the press, until [0081](0081-the-celebration-comes-with-the-scan.md).

## Alternatives ruled out

- **Adding the beer as soon as it is read**: checking a beer in a shop would add it, which [0030](0030-a-scan-reads-a-button-adds.md) avoids.
- **Saving the opinion with the existing routes, right after the addition**: up to four calls, and a network lost in between would keep the beer without its rating.
- **Computing the XP on the phone**: the rules of the XP would be written twice.

## Consequences

- An installed version from before sends no opinion and saves it afterwards, as it always did.
- A press sent again saves the same opinion, so repeating it still changes nothing.
- An unknown code keeps its photo and its form first. Its rating comes after them, because its entry does not exist before.
- Leaving the screen without adding, even to read the page of the beer, drops the opinion that was not sent.

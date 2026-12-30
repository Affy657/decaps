# 0082 The celebration comes with the scan

- Status: Accepted
- Date: 2026-12-30

## Context

Since [0054](0054-one-press-adds-the-beer-and-its-opinion.md), one press saves a beer with its opinion. The celebration still played after that press, on the same screen redrawn: another title, the foam, another button. Adrien saw two pages made of the same pieces, asked three times for a single one, and said that the second one spoiled the joy of the first.

## Decision

The screen that a scan opens is the celebration. There is no other one.

- The cap pops, the foam rises and the XP counts up as soon as the beer is read, for a new beer and for a new format.
- The main button is "Ajouter la bière" or "Ajouter le format". It saves the beer with its opinion, then the page of the beer takes the place of the scan. No screen shows in between.
- Nothing is written before that press, as [0030](0030-a-scan-reads-a-button-adds.md) decided. Leaving the screen adds nothing.
- `GET /codes/{gtin}` therefore tells everything that the press will bring: the rank of the beer, the level after it, the cap gained, and whether nobody has it yet.
- A level gained is a card of that screen, not a screen of its own. The series that would move on are rows of that screen.
- A limit, a failure or a lost network still answers on the screen and keeps the opinion.
- A beer read wrong is disputed before it is added. The phone then adds it with its opinion and disputes it in one go, because only a member who has a beer can dispute its code. When the right beer is only a name, the wrong one stays in the collection until the admin decides, as it did before. A code without a format asks for it first.
- An unknown code keeps its photo and its form. Its celebration comes once they are sent, and the beer is then already added.

## Alternatives ruled out

- **Adding the beer as soon as it is read**: checking a beer in a shop would add it, which 0030 avoids.
- **Keeping the 20 XP of a beer that nobody has for after the press**: it needs a second screen or a title that changes, which is what Adrien asked to remove.
- **Computing the next level on the phone**: the rules of the XP would be written twice.

## Consequences

- A member learns that nobody has a beer before adding it. [0045](0045-discover-a-beer-of-the-catalog.md) hid it so as not to push anyone to drink. The screen still never invites to drink or to scan more, and its small button stays "Scanner".
- What was announced can change before the press, when another member adds the beer in the meantime. The server decides, and the page of the beer and the profile show the right count.
- An installed version from before reads the fields that it knows and keeps its two screens until it is updated.

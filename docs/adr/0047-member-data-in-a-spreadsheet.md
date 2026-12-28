# 0047 Members download their data in a spreadsheet made on the phone

- Status: Accepted
- Date: 2026-12-28

## Context

A member who wanted a copy of their data had to write to the contact address, and Adrien had to gather it by hand. Adrien asked for a button in the settings that gives the collection, the ratings and the profile in a file.

## Decision

- **The app makes the file**, from the two answers that it already reads, `GET /me` and `GET /me/collection`. The API stores codes and speaks no language, see [0009](0009-several-languages-from-the-start.md), and the file is written in the language of the member.
- **The file is a workbook, `.xlsx`**, with three sheets: the profile, the beers with their opinions, and the formats with their day. It opens on a phone and on a computer, and another program can read it.
- **`shared/workbook.ts` writes it**, with `fflate` for the archive. The parts that we need fit in a file of the project.
- **An iPhone opens its share sheet**, where the member picks "Save to Files", because an app installed on an iPhone does not download reliably. The other devices download the file.
- The file is made when the member touches the button, from data already read: a browser refuses to share after a wait.

## Alternatives ruled out

- **JSON**: easy to write, but a phone does not know how to open it.
- **CSV**: a single table, so no place for the profile, and Excel reads its accents and its decimals differently from one country to another.
- **A library that writes workbooks**: one more dependency to follow, with its own, for three simple sheets.

## Consequences

- The photos, the friends, the beers sent and the feedback are not in the file. The page says how to ask for them.
- A suspended member does not reach the settings, and writes to the contact address.
- A new fact kept on a beer or on a profile gets its column in `memberSheets.ts`.

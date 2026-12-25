---
paths:
  - 'apps/web/src/shared/i18n/**'
  - 'apps/web/src/**/*.tsx'
  - 'apps/web/index.html'
---

# Interface text

- **No text in a component.** Every string comes from `apps/web/src/shared/i18n`, labels for screen readers included. `check:architecture` refuses a literal.
- A component reads its texts with `useTexts()`, never from `fr.ts` or `en.ts`. A new text is written in both files at the same time.
- **The database and the API store codes, never sentences.** Only the front speaks a language, see `docs/adr/0009-*`. The emails, the previews of a profile link and of a beer link, and the notifications are the exceptions: they show without the app.
- Numbers, dates, plurals and country names go through `Intl`.
- Routes are in English and do not change with the language.
- The name and brand of a beer are never translated.

## Explanations

- **No sentence explains the interface on a screen.** A clear title, label or icon does the work, and Adrien reads the rest as noise.
- What is still worth explaining goes in an `InfoBubble`, for the member who looks for it.
- An error, a confirmation, a consequence that cannot be undone and an empty state stay on the screen.

## Writing in French

- Use the words of `docs/VOCABULARY.md`: `Amis`, never `Potes`, `Membre`, never `Joueur`.
- Say `tu`. Short sentences, no jargon, no blame.
- An error says what to do next: `Autorise la caméra pour scanner.`
- No em dash, no middle dot, no arrow.
- Nothing encourages drinking.

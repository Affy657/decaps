---
paths:
  - 'apps/web/src/shared/i18n/**'
  - 'apps/web/src/**/*.tsx'
  - 'apps/web/index.html'
---

# Interface text

- **No text in a component.** Every string comes from `apps/web/src/shared/i18n`, labels for screen readers included. `check:architecture` refuses a literal.
- A component reads its texts with `useTexts()`, never from `fr.ts` or `en.ts`. A new text is written in both files at the same time.
- **What few visits read** goes in `i18n/pages`, out of the first load, which has a weight limit: the pages of the admin, the privacy page, the facts about alcohol, the guide of the styles. The route loads it with `loadPageTexts`, and the page reads it with `usePageTexts()`, or `useAdminTexts()` for the admin.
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

## Sounding like a person

Adrien rejected texts that read as written by a machine. In both languages:

- Write what you would say to a friend who asks: who does what, in full sentences. `Pour enlever ta note, glisse tout à gauche.`, never `Tout à gauche, la note s’enlève.`
- No slogan, no balanced pair such as `X, jamais Y`, no joke in place of the information.
- A bubble answers one question in one or two sentences. It names its subject, so that it reads alone.
- An error says what did not work, then what to do. `Le lien n’a pas été copié. Réessaie.`

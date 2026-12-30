---
paths:
  - 'apps/web/src/shared/i18n/**'
  - 'apps/web/src/**/*.tsx'
  - 'apps/web/index.html'
---

# Interface text

- **No text in a component.** Every string comes from `apps/web/src/shared/i18n`, labels for screen readers included. `check:architecture` refuses a literal.
- A component reads its texts with `useTexts()`, never from `fr.ts` or `en.ts`. A new text is written in both files at the same time.
- **What few visits read** goes in `i18n/pages`, out of the first load, which has a weight limit: the pages of the admin, the privacy page, the legal notice, the page of the components, the facts about alcohol, the breweries and their map, what the sheets of the beer page tell about the tastes, the colors, the styles, the strength and the formats. The route loads it with `loadPageTexts`, and the page reads it with `usePageTexts()`, or `useAdminTexts()` for the admin.
- **The database and the API store codes, never sentences.** Only the front speaks a language, see `docs/adr/0009-*`. The emails, the previews of a profile link and of a beer link, the preview of the home in `index.html`, the page of the phones that are too old in `old-phone.html` and the notifications are the exceptions: they show without the app.
- Numbers, dates, plurals and country names go through `Intl`.
- Routes are in English and do not change with the language.
- The name and brand of a beer are never translated.

## Explanations

- **No sentence explains the interface on a screen.** A clear title, label or icon does the work, and Adrien reads the rest as noise.
- What is still worth explaining goes in a sheet behind the "i" of `WithInfo`, for the member who looks for it.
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
- English contracts the way people talk, such as `It doesn’t start.`, except in the privacy page, the legal notice and the facts about alcohol.
- No slogan, no balanced pair such as `X, jamais Y`.
- The sheet of an "i" answers one question in one or two sentences. It names its subject, so that it reads alone.
- An error says what did not work, then what to do. `Le lien n’a pas été copié. Réessaie.`

## Joking about a small frustration

Adrien asked for it on 2026-12-28: a limit, a wait, a network that drops, a wrong code or an empty list is said with a light, teasing tone. `Tout doux !`, then `Tu scannes plus vite que ton ombre. Tu pourras l’ajouter dans 8 min.`

- **The joke never takes the place of the information**: what happened, how long to wait and what to do stay in plain words, next to it.
- **A title holds on two lines of the smallest phone**, and in two or three words when it is drawn over a beer after a scan. The rest goes in the sentence below.
- One joke per message, short, that a friend would say out loud. Tease the situation, the phone, the server or us. A tease about the member stays kind.
- Write the joke again in English instead of translating it.
- No joke about drinking fast, a lot or often.
- No sexist or racist joke, nor any that mocks who people are.
- **These stay sober**: strikes, a suspension, a report, deleting an account or a beer, privacy, the age limit, everything about alcohol, and the admin.

# 0009 Several languages from the start

- Status: Accepted
- Date: 2026-12-24

## Context

The app starts in French, but must be able to speak other languages without a rewrite. Today, the screens read `fr.ts` directly, and the **style** of a beer is a French text stored in the database.

## Decision

**The rule: the database and the API store codes, never sentences. Only the front end speaks a language.**

- **French and English from the very first screen.** A language is a file of texts, typed after the French one: a missing text does not compile. The phone only loads its own.
- **Style, color, format and country** become closed lists of codes. The name and the brand of a beer are not translated.
- **Errors**: the API returns a stable code, the front end translates it. A test checks that every code has its text in every language.
- **Numbers, dates, plurals and country names** go through `Intl`, provided by the browser. Dates are in UTC in the database.
- **The language** is that of the phone, then the one chosen in the settings. It is stored with the profile, for the emails and the link preview.
- **The addresses** are in English and do not change with the language: `/privacy`, `/legal`.
- **No text drawn in an image**, and every component supports a text 40% longer.

## Alternatives ruled out

- **i18next, Lingui, FormatJS, Paraglide**: useful with translators or dozens of languages. Here, a typed file is enough, as on Movie Picker, without one more dependency.
- **French only, translation later**: that is precisely the rewrite to avoid.
- **Translating the beer entries in the database**: pointless, everything that gets translated is a code.

## Consequences

- Every text is written twice. Claude writes the English at the same time.
- Titan One covers all European languages in the Latin alphabet, but not Greek, Cyrillic or Arabic.
- The list of styles needs cleaning up: 24 today, including "Blonde" or "Brune", which are colors.
- The legal age depends on the country, not on the language. The rule stays 18.

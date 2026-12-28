# 0009 Several languages from the start

- Status: Accepted
- Date: 2026-12-24

## Context

The app starts in French, but must be able to speak other languages without a rewrite. Today, the screens read `fr.ts` directly, and the **style** of a beer is a French text stored in the database.

## Decision

**The rule: the database and the API store codes, never sentences. Only the front end speaks a language.** The stories of the catalog are the one exception, see [0027](0027-breweries-and-stories.md).

- **French and English from the very first screen.** A language is a file of texts, typed after the French one: a missing text does not compile. The first visit only loads the one of the phone. The service worker then keeps both, so that changing the phone's language works offline.
- **Style, color, format and country** become closed lists of codes. The name and the brand of a beer are not translated.
- **A style repeats neither the color nor the alcohol level**, which the beer page already shows. A beer without a precise style has none. The list: lager, pale ale, IPA, abbey, trappist, tripel, farmhouse, stout, sour, fruit, radler.
- **Errors**: the API returns a stable code in the `code` field of its `ProblemDetails`, the front end translates it. A code without its text in every language does not compile.
- **Numbers, dates, plurals and country names** go through `Intl`, provided by the browser. Dates are in UTC in the database.
- **The language** is the first one of the phone that we speak, otherwise English, then the one chosen in the settings. The choice stays on the phone, which sends its language with each request for an email.
- **The addresses** are in English and do not change with the language: `/privacy`, `/legal`.
- **No text drawn in an image**, and every component supports a text 40% longer.

## Alternatives ruled out

- **i18next, Lingui, FormatJS, Paraglide**: useful with translators or dozens of languages. Here, a typed file is enough, as on Movie Picker, without one more dependency.
- **French only, translation later**: that is precisely the rewrite to avoid.
- **Translating the beer entries in the database**: pointless, everything that gets translated is a code.

## Consequences

- Every text is written twice. Claude writes the English at the same time.
- Titan One covers all European languages in the Latin alphabet, but not Greek, Cyrillic or Arabic.
- A component reads its texts with `useTexts()`. `check:architecture` refuses the direct import of a language.
- The legal age depends on the country, not on the language. The rule stays 18.

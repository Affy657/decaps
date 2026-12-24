import type { MemberLanguage } from '../api/client'
import { forget, keep, readKept } from '../storage'

export const LANGUAGES = ['fr', 'en'] as const
export type Language = (typeof LANGUAGES)[number]

export const MEMBER_LANGUAGES: Record<Language, MemberLanguage> = { fr: 'french', en: 'english' }

const FALLBACK_LANGUAGE: Language = 'en'

export function pickLanguage(preferences: readonly string[]): Language {
  for (const preference of preferences) {
    const [spoken] = preference.toLowerCase().split('-')
    const language = LANGUAGES.find((candidate) => candidate === spoken)
    if (language !== undefined) return language
  }
  return FALLBACK_LANGUAGE
}

export type LanguageChoice = Language | 'phone'
export const LANGUAGE_CHOICES: readonly LanguageChoice[] = ['phone', ...LANGUAGES]
export const LANGUAGE_NAMES: Record<Language, string> = { fr: 'Français', en: 'English' }

const KEPT_CHOICE = 'language'

export function readLanguageChoice(): LanguageChoice {
  const kept = readKept(KEPT_CHOICE)
  return LANGUAGES.find((language) => language === kept) ?? 'phone'
}

export function keepLanguageChoice(choice: LanguageChoice): void {
  if (choice === 'phone') forget(KEPT_CHOICE)
  else keep(KEPT_CHOICE, choice)
}

export const languageOf = (choice: LanguageChoice): Language =>
  choice === 'phone' ? pickLanguage(navigator.languages) : choice

import type { MemberLanguage } from '../api/client'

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

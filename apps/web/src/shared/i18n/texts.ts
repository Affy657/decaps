import type { fr } from './fr'
import type { Language } from './languages'

export type Texts = typeof fr

const LOADERS: Record<Language, () => Promise<Texts>> = {
  fr: async () => (await import('./fr')).fr,
  en: async () => (await import('./en')).en,
}

export function loadTexts(language: Language): Promise<Texts> {
  return LOADERS[language]()
}

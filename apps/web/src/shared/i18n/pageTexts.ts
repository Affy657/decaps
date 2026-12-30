import { useLoaderData } from 'react-router'
import { languageOf, readLanguageChoice, type Language } from './languages'
import type { fr } from './pages/fr'

export type PageTexts = typeof fr

const LOADERS: Record<Language, () => Promise<PageTexts>> = {
  fr: async () => (await import('./pages/fr')).fr,
  en: async () => (await import('./pages/en')).en,
}

export function loadPageTexts(): Promise<PageTexts> {
  return LOADERS[languageOf(readLanguageChoice())]()
}

export const textsReadOnce = { loader: loadPageTexts, shouldRevalidate: () => false }

export const usePageTexts = () => useLoaderData<PageTexts>()

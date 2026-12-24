import type { ReactNode } from 'react'
import { en } from '../i18n/en'
import { fr } from '../i18n/fr'
import type { Language } from '../i18n/languages'
import type { Texts } from '../i18n/texts'
import { TextsProvider } from '../i18n/TextsProvider'

const TEXTS: Record<Language, Texts> = { fr, en }

export function withTexts(children: ReactNode, language: Language = 'fr') {
  return <TextsProvider texts={TEXTS[language]}>{children}</TextsProvider>
}

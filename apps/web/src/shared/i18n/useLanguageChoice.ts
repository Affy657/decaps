import { createContext, useContext } from 'react'
import type { LanguageChoice } from './languages'

type LanguageChoiceState = {
  readonly choice: LanguageChoice
  readonly choose: (choice: LanguageChoice) => Promise<void>
}

export const LanguageChoiceContext = createContext<LanguageChoiceState | null>(null)

export function useLanguageChoice(): LanguageChoiceState {
  const state = useContext(LanguageChoiceContext)
  if (state === null) throw new Error('useLanguageChoice needs a TextsProvider above it.')
  return state
}

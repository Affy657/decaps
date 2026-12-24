import type { ReactNode } from 'react'
import type { Texts } from './texts'
import { TextsContext } from './useTexts'

type TextsProviderProps = Readonly<{
  texts: Texts
  children: ReactNode
}>

export function TextsProvider({ texts, children }: TextsProviderProps) {
  return <TextsContext value={texts}>{children}</TextsContext>
}

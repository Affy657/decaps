import { useMemo, useState, type ReactNode } from 'react'
import {
  keepLanguageChoice,
  languageOf,
  readLanguageChoice,
  type LanguageChoice,
} from './languages'
import { loadTexts, type Texts } from './texts'
import { LanguageChoiceContext } from './useLanguageChoice'
import { TextsContext } from './useTexts'

type TextsProviderProps = Readonly<{
  texts: Texts
  children: ReactNode
}>

export function TextsProvider({ texts: firstTexts, children }: TextsProviderProps) {
  const [texts, setTexts] = useState(firstTexts)
  const [choice, setChoice] = useState(readLanguageChoice)

  const languageChoice = useMemo(() => {
    const choose = async (next: LanguageChoice) => {
      const language = languageOf(next)
      const nextTexts = await loadTexts(language)
      keepLanguageChoice(next)
      document.documentElement.lang = language
      setTexts(nextTexts)
      setChoice(next)
    }
    return { choice, choose }
  }, [choice])

  return (
    <LanguageChoiceContext value={languageChoice}>
      <TextsContext value={texts}>{children}</TextsContext>
    </LanguageChoiceContext>
  )
}

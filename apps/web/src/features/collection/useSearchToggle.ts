import { useState } from 'react'

export type SearchToggle = {
  readonly text: string | null
  readonly isFieldFocused: boolean
  readonly isButtonFocused: boolean
  readonly change: (text: string) => void
  readonly open: () => void
  readonly close: () => void
}

export function useSearchToggle(
  text: string | null,
  onSearch: (text: string | null) => void,
): SearchToggle {
  const [focused, setFocused] = useState<'field' | 'button' | null>(null)

  if (text === null && focused === 'field') setFocused(null)

  return {
    text,
    isFieldFocused: focused === 'field',
    isButtonFocused: focused === 'button',
    change: onSearch,
    open: () => {
      setFocused('field')
      onSearch('')
    },
    close: () => {
      setFocused('button')
      onSearch(null)
    },
  }
}

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import type { BeerSuggestion } from '@/shared/api/client'
import { findLookAlikes } from './additionApi'

const NONE: readonly BeerSuggestion[] = []

export function useLookAlikes() {
  const [asked, setAsked] = useState(NONE)
  const [declined, setDeclined] = useState<ReadonlySet<string>>(new Set())
  const search = useMutation({
    networkMode: 'always',
    mutationFn: (name: string) => findLookAlikes(name),
  })

  const askAbout = (name: string, onNone: () => void) =>
    search.mutate(name, {
      onSuccess: (found) => {
        const lookAlikes = found.filter(({ id }) => !declined.has(id))
        if (lookAlikes.length === 0) onNone()
        else setAsked(lookAlikes)
      },
    })
  const close = () => setAsked(NONE)
  const decline = () => {
    setDeclined(new Set([...declined, ...asked.map(({ id }) => id)]))
    close()
  }

  return { asked, isSearching: search.isPending, askAbout, decline, close }
}

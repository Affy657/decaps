import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import type { BeerSuggestion } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'
import { findLookAlikes } from './additionApi'

type LabelledBeer = { readonly name: string; readonly alcoholFree: boolean | null }

const NONE: readonly BeerSuggestion[] = []

export function useLookAlikes(code: Gtin) {
  const [asked, setAsked] = useState(NONE)
  const [declined, setDeclined] = useState<ReadonlySet<string>>(new Set())
  const search = useMutation({
    networkMode: 'always',
    mutationFn: ({ name, alcoholFree }: LabelledBeer) => findLookAlikes(name, alcoholFree, code),
  })

  const askAbout = (beer: LabelledBeer, onNone: () => void) =>
    search.mutate(beer, {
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

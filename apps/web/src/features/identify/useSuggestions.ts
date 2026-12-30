import { skipToken, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { BeerSuggestion } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'
import { searchBeers } from './additionApi'

const TYPING_PAUSE_MS = 250
const SHORTEST_SEARCH = 2
const NOTHING: readonly BeerSuggestion[] = []

function useSettled(value: string): string {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(value), TYPING_PAUSE_MS)
    return () => window.clearTimeout(timer)
  }, [value])
  return settled
}

export function useSuggestions(
  typed: string,
  alcoholFree: boolean | null,
  code: Gtin,
): readonly BeerSuggestion[] {
  const search = useSettled(typed.trim())
  const isSearching = search.length >= SHORTEST_SEARCH && typed.trim().startsWith(search)
  const { data } = useQuery({
    queryKey: ['beer-suggestions', search, alcoholFree, code],
    queryFn: isSearching ? () => searchBeers(search, alcoholFree, code) : skipToken,
    placeholderData: (previous, query) =>
      search.startsWith(String(query?.queryKey[1]))
        ? previous?.filter((beer) => alcoholFree === null || beer.alcoholFree === alcoholFree)
        : undefined,
    retry: false,
  })
  return isSearching ? (data ?? NOTHING) : NOTHING
}

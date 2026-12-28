import { useState } from 'react'
import { useSearchParams } from 'react-router'

const SEARCH_KEY = 'search'

export function useAddressedSearch(startWith = '') {
  const [address, setAddress] = useSearchParams()
  const [search, setSearch] = useState(address.get(SEARCH_KEY) ?? startWith)
  const searchFor = (typed: string) => {
    setSearch(typed)
    setAddress(
      (current) => {
        const changed = new URLSearchParams(current)
        if (typed === '') changed.delete(SEARCH_KEY)
        else changed.set(SEARCH_KEY, typed)
        return changed
      },
      { replace: true },
    )
  }
  return [search, searchFor] as const
}

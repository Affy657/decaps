import { useState } from 'react'
import { NavigationType, useLocation, useNavigationType, useSearchParams } from 'react-router'

const SEARCH_KEY = 'search'

export function useAddressedSearch(startWith = '') {
  const [address, setAddress] = useSearchParams()
  const { key } = useLocation()
  const isTyping = useNavigationType() === NavigationType.Replace
  const addressed = address.get(SEARCH_KEY) ?? startWith
  const [visit, setVisit] = useState(key)
  const [search, setSearch] = useState(addressed)
  if (!isTyping && visit !== key) {
    setVisit(key)
    setSearch(addressed)
  }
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

import { useState } from 'react'
import { matchesSearch } from './matchesSearch'

const READ_AT_A_GLANCE = 12

export function useListSearch<Item>(items: readonly Item[], nameOf: (item: Item) => string) {
  const [search, setSearch] = useState('')
  const isLong = items.length > READ_AT_A_GLANCE
  const matches = matchesSearch(search)
  return {
    isLong,
    search,
    setSearch,
    found: isLong ? items.filter((item) => matches(nameOf(item))) : items,
  }
}

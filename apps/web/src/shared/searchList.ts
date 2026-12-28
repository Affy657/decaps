import { matchesSearch } from './matchesSearch'

const READ_AT_A_GLANCE = 12

export function searchList<Item>(
  items: readonly Item[],
  nameOf: (item: Item) => string,
  search: string,
) {
  const isLong = items.length > READ_AT_A_GLANCE
  const matches = matchesSearch(search)
  return { isLong, found: isLong ? items.filter((item) => matches(nameOf(item))) : items }
}

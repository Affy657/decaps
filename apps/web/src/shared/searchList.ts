import { matchesSearch } from './matchesSearch'

const READ_AT_A_GLANCE = 12

export const isLongCount = (count: number) => count > READ_AT_A_GLANCE

export function searchList<Item>(
  items: readonly Item[],
  nameOf: (item: Item) => string,
  search: string,
) {
  const isLong = isLongCount(items.length)
  const matches = matchesSearch(search)
  return { isLong, found: isLong ? items.filter((item) => matches(nameOf(item))) : items }
}

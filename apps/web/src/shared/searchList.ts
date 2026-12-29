import { matchesSearch } from './matchesSearch'

const READ_AT_A_GLANCE = 12

export const isLongList = (items: readonly unknown[]) => items.length > READ_AT_A_GLANCE

export function searchList<Item>(
  items: readonly Item[],
  nameOf: (item: Item) => string,
  search: string,
) {
  const isLong = isLongList(items)
  const matches = matchesSearch(search)
  return { isLong, found: isLong ? items.filter((item) => matches(nameOf(item))) : items }
}

import { startsWords } from './matchesSearch'

export function suggestAmong<Item>(
  items: readonly Item[],
  nameOf: (item: Item) => string,
  typed: string,
): readonly Item[] {
  const placeIn = startsWords(typed)
  return items
    .map((item) => ({ item, place: placeIn(nameOf(item)) }))
    .filter(({ place }) => place !== null)
    .toSorted((one, other) => Number(one.place === 'later') - Number(other.place === 'later'))
    .map(({ item }) => item)
}

import type { CollectedBeer } from './collectedBeer'

const COMBINING_MARKS = /\p{Mn}/gu

const plain = (text: string) =>
  text.normalize('NFD').replaceAll(COMBINING_MARKS, '').replaceAll('’', "'").toLowerCase()

export function searchBeers(
  beers: readonly CollectedBeer[],
  search: string,
): readonly CollectedBeer[] {
  const words = plain(search).split(/\s+/)
  return beers.filter(({ name }) => words.every((word) => plain(name).includes(word)))
}

import type { CollectedBeer } from './collectedBeer'

const COMBINING_MARKS = /\p{Mn}/gu
const UNSPLIT_LETTERS = { œ: 'oe', æ: 'ae', ø: 'o', ß: 'ss', ł: 'l' }

const plain = (text: string) =>
  Object.entries(UNSPLIT_LETTERS).reduce(
    (current, [letter, letters]) => current.replaceAll(letter, letters),
    text.normalize('NFD').replaceAll(COMBINING_MARKS, '').replaceAll('’', "'").toLowerCase(),
  )

export function searchBeers(
  beers: readonly CollectedBeer[],
  search: string,
): readonly CollectedBeer[] {
  const words = plain(search).split(/\s+/)
  return beers.filter(({ name }) => words.every((word) => plain(name).includes(word)))
}

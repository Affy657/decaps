const COMBINING_MARKS = /\p{Mn}/gu
const UNSPLIT_LETTERS = { œ: 'oe', æ: 'ae', ø: 'o', ß: 'ss', ł: 'l' }

const plain = (text: string) =>
  Object.entries(UNSPLIT_LETTERS).reduce(
    (current, [letter, letters]) => current.replaceAll(letter, letters),
    text.normalize('NFD').replaceAll(COMBINING_MARKS, '').replaceAll('’', "'").toLowerCase(),
  )

export function matchesSearch(search: string): (name: string) => boolean {
  const words = plain(search).split(/\s+/)
  return (name) => words.every((word) => plain(name).includes(word))
}

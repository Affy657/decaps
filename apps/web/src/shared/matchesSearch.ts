const COMBINING_MARKS = /\p{Mn}/gu
const UNSPLIT_LETTERS = { œ: 'oe', æ: 'ae', ø: 'o', ß: 'ss', ł: 'l' }

const plain = (text: string) =>
  Object.entries(UNSPLIT_LETTERS).reduce(
    (current, [letter, letters]) => current.replaceAll(letter, letters),
    text.normalize('NFD').replaceAll(COMBINING_MARKS, '').replaceAll('’', "'").toLowerCase(),
  )

const wordsOf = (text: string) => plain(text).match(/[\p{L}\p{N}]+/gu) ?? []

export function holdsWords(text: string, words: string): boolean {
  const held = new Set(wordsOf(text))
  return wordsOf(words).every((word) => held.has(word))
}

export function matchesSearch(search: string): (name: string) => boolean {
  const words = plain(search).split(/\s+/)
  return (name) => words.every((word) => plain(name).includes(word))
}

export function startsWords(typed: string): (name: string) => 'first' | 'later' | null {
  const starts = wordsOf(typed)
  const [firstStart] = starts
  return (name) => {
    const words = wordsOf(name)
    if (firstStart === undefined) return null
    if (!starts.every((start) => words.some((word) => word.startsWith(start)))) return null
    return words[0]?.startsWith(firstStart) === true ? 'first' : 'later'
  }
}

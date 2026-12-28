const WORDS = /[\p{L}\p{M}\p{N}]+/gu
const FIRST_LETTER = /^.\p{M}*/u
const SMALL_WORDS = new Set(
  'a an and au aux d de des du en et l la le les of the un une'.split(' '),
)
const MOST_INITIALS = 2

export function beerInitials(name: string): string {
  const words = name.match(WORDS) ?? []
  const telling = words.filter((word) => !SMALL_WORDS.has(word.toLowerCase()))
  return (telling.length > 0 ? telling : words)
    .slice(0, MOST_INITIALS)
    .map((word) => FIRST_LETTER.exec(word)?.[0] ?? '')
    .join('')
    .toLocaleUpperCase('fr')
}

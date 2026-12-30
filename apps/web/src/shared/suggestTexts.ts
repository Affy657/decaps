import { matchesSearch, plain } from './matchesSearch'

const MOST_SUGGESTIONS = 5
const LINKING_WORDS = new Set(
  'l d la le les un une du de des et au aux à the a of and van het der die das und'.split(' '),
)

type Word = { readonly key: string; readonly start: number; readonly end: number }

type Candidate = {
  readonly key: string
  readonly text: string
  readonly isWholeName: boolean
  readonly nameCount: number
}

export type SuggestedText = { readonly text: string; readonly count: number }

export type TextPart = { readonly part: string; readonly at: number; readonly isTyped: boolean }

const wordsIn = (text: string): readonly Word[] =>
  Array.from(text.matchAll(/[\p{L}\p{N}\p{M}]+/gu), ({ 0: word, index }) => ({
    key: plain(word),
    start: index,
    end: index + word.length,
  }))

const keyOf = (words: readonly Word[]) => words.map(({ key }) => key).join(' ')

const holdsStarts = (words: readonly Word[], starts: readonly Word[]) =>
  starts.every((start) => words.some(({ key }) => key.startsWith(start.key)))

function candidatesIn(name: string, starts: readonly Word[]): readonly Candidate[] {
  const words = wordsIn(name)
  const candidates = words
    .flatMap((word, place) => [
      { held: words.slice(0, place + 1), start: 0, end: word.end },
      { held: [word], start: word.start, end: word.end },
    ])
    .filter(({ held }) => holdsStarts(held, starts))
    .map(({ held, start, end }): [string, Candidate] => {
      const key = keyOf(held)
      const isWholeName = held.length === words.length
      const text = isWholeName ? name : name.slice(start, end)
      return [key, { key, text, isWholeName, nameCount: 1 }]
    })
  return [...new Map(candidates).values()]
}

function gather(candidates: readonly Candidate[]): readonly Candidate[] {
  const gathered = new Map<string, Candidate>()
  for (const candidate of candidates) {
    const same = gathered.get(candidate.key)
    gathered.set(candidate.key, {
      ...(same?.isWholeName === true ? same : candidate),
      nameCount: (same?.nameCount ?? 0) + 1,
    })
  }
  return [...gathered.values()]
}

const isShared = ({ key, nameCount }: Candidate) =>
  nameCount > 1 && !LINKING_WORDS.has(key.split(' ').at(-1) ?? '')

function withoutHalfTexts(candidates: readonly Candidate[]): readonly Candidate[] {
  const shared = candidates.filter(isShared)
  const isHalfOf = (half: Candidate) => (whole: Candidate) =>
    whole.nameCount === half.nameCount &&
    whole.key !== half.key &&
    ` ${whole.key} `.includes(` ${half.key} `)
  return candidates.filter(
    (candidate) =>
      candidate.isWholeName || (isShared(candidate) && !shared.some(isHalfOf(candidate))),
  )
}

export function suggestTexts(names: readonly string[], typed: string): readonly SuggestedText[] {
  const starts = wordsIn(typed)
  const [firstStart] = starts
  if (firstStart === undefined) return []
  const isLater = ({ key }: Candidate) => Number(!key.startsWith(firstStart.key))
  const candidates = gather(names.flatMap((name) => candidatesIn(name, starts)))
  return withoutHalfTexts(candidates)
    .filter(({ key }) => key !== keyOf(starts))
    .toSorted((one, other) => isLater(one) - isLater(other) || other.nameCount - one.nameCount)
    .slice(0, MOST_SUGGESTIONS)
    .map(({ text }) => ({ text, count: names.filter(matchesSearch(text)).length }))
}

export function markedParts(text: string, typed: string): readonly TextPart[] {
  const starts = wordsIn(typed).map(({ key }) => key)
  const parts: TextPart[] = []
  let at = 0
  const cut = (end: number, isTyped: boolean) => {
    if (end > at) parts.push({ part: text.slice(at, end), at, isTyped })
    at = Math.max(at, end)
  }
  for (const { key, start, end } of wordsIn(text)) {
    const lengths = starts
      .filter((typedKey) => key.startsWith(typedKey))
      .map((typedKey) => typedKey.length)
    const marked = Math.max(0, ...lengths)
    if (marked > 0) {
      cut(start, false)
      cut(Math.min(start + marked, end), true)
    }
  }
  cut(text.length, false)
  return parts
}

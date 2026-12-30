import type { Problem } from '@/shared/api/problem'
import type { AnswerTo, BeerToAdd, ScanAnswer, ScanResult } from './useScan'

export type Setback =
  | { readonly kind: 'problem'; readonly problem: Problem }
  | { readonly kind: 'limit'; readonly nextAdditionAt: number }

export const waitsForNetwork = (setback: Setback | null) =>
  setback?.kind === 'problem' && setback.problem === 'offline'

export type ShownAnswer = Exclude<ScanAnswer, AnswerTo<'formatNeeded'>>
type Shown = { readonly answer: ShownAnswer; readonly setback: Setback | null }

export function shownAnswer(result: ScanResult, beerToAdd: BeerToAdd | null): Shown | null {
  if (result.kind === 'failed') {
    const setback = { kind: 'problem', problem: result.problem } as const
    return beerToAdd && { answer: beerToAdd, setback }
  }
  const { answer } = result
  if (answer.outcome === 'formatNeeded') return null
  if (beerToAdd === null) return { answer, setback: null }
  if (answer.outcome === 'limitReached') {
    const { nextAdditionAt } = answer
    return { answer: beerToAdd, setback: { kind: 'limit', nextAdditionAt } }
  }
  return { answer, setback: null }
}

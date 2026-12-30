import type { BeerFormat } from '@/shared/domain/format'
import { isToAdd, type AnswerTo, type BeerToAdd, type ScanAnswer } from './useScan'

type AddedAnswer = AnswerTo<'newBeer' | 'newFormat'>
export type OwnedAnswer = AddedAnswer | AnswerTo<'alreadyOwned'>
export type AdditionStep = BeerToAdd | AddedAnswer
export type BeerAnswer = AdditionStep | OwnedAnswer

export const showsBeer = (answer: ScanAnswer): answer is BeerAnswer =>
  'beer' in answer || 'catalogBeer' in answer

export const beerIdOf = (answer: AdditionStep) =>
  answer.outcome === 'notOwned' ? answer.catalogBeer.id : answer.beer.id

export const isNew = (answer: AdditionStep): answer is AnswerTo<'notOwned' | 'newBeer'> =>
  answer.outcome === 'notOwned' || answer.outcome === 'newBeer'

export const isOwned = (answer: BeerAnswer): answer is OwnedAnswer => !isToAdd(answer)

export const bringsNothing = (answer: BeerAnswer, format: BeerFormat | null) =>
  answer.outcome === 'otherFormatOwned' &&
  answer.beer.formats.some((owned) => owned.format === format)

export const progressOf = (answer: AdditionStep) =>
  isToAdd(answer) ? answer.nextProgress : answer.progress

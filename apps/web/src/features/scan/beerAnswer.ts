import { isToAdd, type AnswerTo, type BeerToAdd, type ScanAnswer } from './useScan'

type AddedAnswer = AnswerTo<'newBeer' | 'newFormat'>
export type OwnedAnswer = AddedAnswer | AnswerTo<'alreadyOwned'>
export type AdditionStep = BeerToAdd | AddedAnswer
export type BeerAnswer = AdditionStep | OwnedAnswer

export const showsBeer = (answer: ScanAnswer): answer is BeerAnswer =>
  'beer' in answer || 'catalogBeer' in answer

export const isOwned = (answer: BeerAnswer): answer is OwnedAnswer => !isToAdd(answer)

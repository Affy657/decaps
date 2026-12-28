import type { ScannedBeer } from '@/shared/api/client'
import type { AnswerTo, ScanAnswer } from './useScan'

type RefusedAnswer = AnswerTo<'limitReached'> & { readonly scannedBeer: ScannedBeer }

export type BeerAnswer =
  | AnswerTo<'notOwned' | 'otherFormatOwned' | 'newBeer' | 'newFormat' | 'alreadyOwned'>
  | RefusedAnswer

export const showsBeer = (answer: ScanAnswer): answer is BeerAnswer =>
  'beer' in answer ||
  'catalogBeer' in answer ||
  (answer.outcome === 'limitReached' && answer.scannedBeer !== null)

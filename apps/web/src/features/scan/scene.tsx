import type { ReactNode } from 'react'
import type { DescribedBeer } from '@/features/beers/beerFacts'
import type { PicturedBeer } from '@/features/beers/beerPhotos'
import { withShownName } from '@/features/beers/shownName'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { BeerFormat } from '@/shared/domain/format'
import type { Texts } from '@/shared/i18n/texts'
import { additionProblemTitle } from './additionProblemTitle'
import { bringsNothing, type BeerAnswer } from './beerAnswer'
import { CountCap } from './CountCap'
import { GivenRating } from './GivenRating'
import { Rank } from './Rank'
import type { Setback } from './setback'
import type { AnswerTo } from './useScan'

type Scene = {
  readonly title: string
  readonly beer: PicturedBeer & DescribedBeer & { readonly id: string }
  readonly otherFormat?: BeerFormat | undefined
  readonly cap?: ReactNode
  readonly foamy?: boolean
  readonly uncapping?: boolean
  readonly short?: boolean
}

const otherFormatOf = ({ formats }: CollectedBeer, format: BeerFormat | null) =>
  formats.find((owned) => owned.format !== format)?.format

const countWith = (answer: AnswerTo<'otherFormatOwned'>, format: BeerFormat | null) =>
  answer.beer.formats.length + (bringsNothing(answer, format) ? 0 : 1)

const ratingCapOf = ({ rating }: CollectedBeer) =>
  rating === null ? {} : { cap: <GivenRating rating={rating} /> }

function titleOf(title: string, setback: Setback | null, texts: Texts): string {
  if (setback === null) return title
  return setback.kind === 'limit'
    ? texts.limitReached.title
    : additionProblemTitle(setback.problem, texts)
}

type ScannedStep = {
  readonly answer: BeerAnswer
  readonly chosenFormat: BeerFormat | null
  readonly setback: Setback | null
  readonly isNeverSeen: boolean
}

const NEW_BEER = { foamy: true, short: true, uncapping: true }

export function sceneOf(
  { answer, chosenFormat, setback, isNeverSeen }: ScannedStep,
  texts: Texts,
): Scene {
  const { format } = answer
  switch (answer.outcome) {
    case 'notOwned':
      return {
        title: titleOf(
          answer.discovered ? texts.identify.neverSeen : texts.newBeer.title,
          setback,
          texts,
        ),
        beer: withShownName(answer.catalogBeer, texts),
        cap: <Rank position={answer.beerCount} />,
        ...NEW_BEER,
      }
    case 'otherFormatOwned':
      return {
        title: titleOf(texts.newFormat.title, setback, texts),
        beer: answer.beer,
        otherFormat: otherFormatOf(answer.beer, format),
        cap: <CountCap count={countWith(answer, chosenFormat)} noun={texts.newFormat.noun} />,
        foamy: true,
        short: true,
      }
    case 'alreadyOwned':
      return {
        title: texts.alreadyOwned.title,
        beer: answer.beer,
        ...ratingCapOf(answer.beer),
      }
    case 'newFormat':
      return {
        title: texts.newFormat.added,
        beer: answer.beer,
        otherFormat: otherFormatOf(answer.beer, format),
        cap: <CountCap count={answer.beer.formats.length} noun={texts.newFormat.noun} />,
        foamy: true,
        short: true,
      }
    default:
      return {
        title: isNeverSeen || answer.discovered ? texts.identify.neverSeen : texts.newBeer.added,
        beer: answer.beer,
        cap: <Rank position={answer.beerCount} />,
        ...NEW_BEER,
      }
  }
}

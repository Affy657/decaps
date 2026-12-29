import type { ReactNode } from 'react'
import type { DescribedBeer } from '@/features/beers/beerFacts'
import type { PicturedBeer } from '@/features/beers/beerPhotos'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { BeerFormat } from '@/shared/domain/format'
import type { Texts } from '@/shared/i18n/texts'
import type { BeerAnswer } from './beerAnswer'
import { CountCap } from './CountCap'
import { GivenRating } from './GivenRating'
import { hasDetails } from './hasDetails'
import { Rank } from './Rank'

type Scene = {
  readonly title: string
  readonly beer: PicturedBeer & DescribedBeer & { readonly id: string }
  readonly format: BeerFormat | null
  readonly otherFormat?: BeerFormat | undefined
  readonly cap?: ReactNode
  readonly foamy?: boolean
  readonly short?: boolean
}

const otherFormatOf = ({ formats }: CollectedBeer, format: BeerFormat | null) =>
  formats.find((owned) => owned.format !== format)?.format

const ratingCapOf = ({ rating }: CollectedBeer) =>
  rating === null ? {} : { cap: <GivenRating rating={rating} /> }

export function sceneOf(answer: BeerAnswer, isNeverSeen: boolean, texts: Texts): Scene {
  const { format } = 'format' in answer ? answer : answer.scannedBeer
  switch (answer.outcome) {
    case 'notOwned':
      return { title: texts.newBeer.title, beer: answer.catalogBeer, format, short: true }
    case 'limitReached':
      return { title: texts.limitReached.title, beer: answer.scannedBeer, format, short: true }
    case 'otherFormatOwned':
      return {
        title: texts.newFormat.title,
        beer: answer.beer,
        format,
        otherFormat: otherFormatOf(answer.beer, format),
        ...ratingCapOf(answer.beer),
      }
    case 'alreadyOwned':
      return {
        title: texts.alreadyOwned.title,
        beer: answer.beer,
        format,
        ...ratingCapOf(answer.beer),
      }
    case 'newFormat':
      return {
        title: texts.newFormat.added,
        beer: answer.beer,
        format,
        otherFormat: otherFormatOf(answer.beer, format),
        cap: <CountCap count={answer.beer.formats.length} noun={texts.newFormat.noun} />,
        foamy: true,
      }
    default:
      return {
        title: isNeverSeen || answer.discovered ? texts.identify.neverSeen : texts.newBeer.added,
        beer: answer.beer,
        format,
        cap: <Rank position={answer.beerCount} />,
        foamy: true,
        short: hasDetails(answer),
      }
  }
}

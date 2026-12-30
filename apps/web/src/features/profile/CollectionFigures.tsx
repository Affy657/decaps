import type { ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { BeerFormat } from '@/shared/domain/format'
import { useTexts } from '@/shared/i18n/useTexts'
import { CansPicture, CapPicture } from './FigurePictures'
import { FiguresCard } from './FiguresCard'
import { FigureTile } from './FigureTile'
import { FormatsFigure } from './FormatsFigure'

const NO_CAN: readonly CollectedBeer[] = []

type CollectionFiguresProps = {
  readonly isMine?: boolean
  readonly beerCount: number
  readonly formatCount: number
  readonly extraCount: number | undefined
  readonly beers: readonly CollectedBeer[] | undefined
  readonly cans: readonly CollectedBeer[] | undefined
  readonly paths: {
    readonly beers: string
    readonly extras: string
    readonly format: (format: BeerFormat) => string
  }
  readonly seriesFigure: ReactNode
}

export function CollectionFigures({
  isMine = false,
  beerCount,
  formatCount,
  extraCount,
  beers,
  cans = NO_CAN,
  paths,
  seriesFigure,
}: CollectionFiguresProps) {
  const { extras, profile } = useTexts()
  return (
    <FiguresCard>
      <li>
        <FigureTile
          to={paths.beers}
          count={beerCount}
          risesAs={isMine ? 'profileBeers' : undefined}
          noun={profile.figures.beers(beerCount)}
          picture={<CapPicture />}
        />
      </li>
      <li>
        <FormatsFigure
          count={formatCount}
          risesAs={isMine ? 'profileFormats' : undefined}
          beers={beers}
          pathOf={paths.format}
        />
      </li>
      <li>{seriesFigure}</li>
      <li>
        <FigureTile
          to={paths.extras}
          count={extraCount}
          risesAs={isMine ? 'profileExtras' : undefined}
          noun={extras.noun}
          picture={<CansPicture cans={cans} />}
        />
      </li>
    </FiguresCard>
  )
}

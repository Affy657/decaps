import { useParams } from 'react-router'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useCollectionQuery } from '@/features/collection/useCollection'
import { useMemberCollection } from '@/features/friends/useFriends'
import { FigureTile } from '@/features/profile/FigureTile'
import { useTexts } from '@/shared/i18n/useTexts'
import { memberSeriesPath, PATHS } from '@/shared/paths'
import type { NumberName } from '@/shared/shownNumbers'
import { CratePicture } from './CratePicture'
import { countComplete } from './filledSeries'
import { useSeries } from './useSeries'

type SeriesFigureProps = {
  readonly beers: readonly CollectedBeer[] | undefined
  readonly to: string
  readonly risesAs?: NumberName
}

function SeriesFigure({ beers, to, risesAs }: SeriesFigureProps) {
  const { series: texts } = useTexts()
  const { data: series } = useSeries()
  const isKnown = series !== undefined && beers !== undefined
  const count = isKnown ? countComplete(series, beers) : undefined
  return (
    <FigureTile
      to={to}
      count={count}
      risesAs={risesAs}
      noun={texts.noun(count ?? 0)}
      picture={<CratePicture isFilled={count !== undefined && count > 0} />}
    />
  )
}

export function MySeriesFigure() {
  return (
    <SeriesFigure
      beers={useCollectionQuery().data?.beers}
      to={PATHS.series}
      risesAs="profileSeries"
    />
  )
}

export function MemberSeriesFigure() {
  const { username = '' } = useParams()
  return <SeriesFigure beers={useMemberCollection(username).data} to={memberSeriesPath(username)} />
}

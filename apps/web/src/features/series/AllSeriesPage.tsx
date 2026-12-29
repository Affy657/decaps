import { GhostFrames } from '@/features/beers/FrameGrid'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { useTexts } from '@/shared/i18n/useTexts'
import { ArrangedSeries } from './ArrangedSeries'
import { LoadedSeries } from './LoadedSeries'
import { SeriesScreen } from './SeriesScreen'
import { useArrangement } from './useArrangement'

const MISSING_FRAMES = 3

export function AllSeriesPage() {
  const { common, series: texts } = useTexts()
  const { category } = useArrangement()
  return (
    <SeriesScreen
      info={{
        ariaLabel: common.about(texts.title),
        text: category === 'formats' ? texts.formatsInfo : texts.info,
      }}
    >
      <LoadedSeries>
        {(series, collection) =>
          series.length > 0 ? (
            <ArrangedSeries series={series} collection={collection} />
          ) : (
            <EmptyPanel
              picture={<GhostFrames count={MISSING_FRAMES} />}
              title={texts.emptyTitle}
              text={texts.emptyText}
            />
          )
        }
      </LoadedSeries>
    </SeriesScreen>
  )
}

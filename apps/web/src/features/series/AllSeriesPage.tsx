import { GhostFrames } from '@/features/beers/FrameGrid'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { ArrangedSeries } from './ArrangedSeries'
import { LoadedSeries } from './LoadedSeries'
import { useArrangement } from './useArrangement'

const MISSING_FRAMES = 3

export function AllSeriesPage() {
  const { common, series: texts } = useTexts()
  const { category } = useArrangement()
  return (
    <Screen
      title={texts.title}
      info={{
        ariaLabel: common.about(texts.title),
        text: category === 'formats' ? texts.formatsInfo : texts.info,
      }}
      onBack={useGoBack(PATHS.profile)}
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
    </Screen>
  )
}

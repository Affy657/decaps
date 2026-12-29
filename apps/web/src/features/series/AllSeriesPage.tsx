import { GhostFrames } from '@/features/beers/FrameGrid'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Screen } from '@/features/friends/Screen'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { ArrangedSeries } from './ArrangedSeries'
import { fillSeries } from './filledSeries'
import { LoadedSeries } from './LoadedSeries'

const MISSING_FRAMES = 3

export function AllSeriesPage() {
  const { common, series: texts } = useTexts()
  return (
    <Screen
      title={texts.title}
      info={{ ariaLabel: common.about(texts.title), text: texts.info }}
      onBack={useGoBack(PATHS.profile)}
    >
      <LoadedSeries>
        {(series, collection) =>
          series.length > 0 ? (
            <ArrangedSeries series={series.map((one) => fillSeries(one, collection))} />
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

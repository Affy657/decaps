import { GhostFrames } from '@/features/beers/FrameGrid'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Screen } from '@/features/friends/Screen'
import { SearchedList } from '@/features/friends/SearchedList'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import styles from './AllSeriesPage.module.css'
import { Crate } from './Crate'
import { fillAll, type FilledSeries } from './filledSeries'
import { LoadedSeries } from './LoadedSeries'

const MISSING_FRAMES = 3

function Crates({ series }: { readonly series: readonly FilledSeries[] }) {
  const { series: texts, story } = useTexts()
  return (
    <SearchedList
      items={series}
      nameOf={({ title }) => story.tell(title)}
      label={texts.search}
      nothing={texts.nothing}
    >
      {(found) => (
        <ul className={styles.crates} aria-label={texts.title}>
          {found.map((one) => (
            <li key={one.id}>
              <Crate series={one} />
            </li>
          ))}
        </ul>
      )}
    </SearchedList>
  )
}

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
            <Crates series={fillAll(series, collection)} />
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

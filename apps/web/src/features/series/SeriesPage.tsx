import { useParams } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { BeerCard } from '@/features/collection/BeerCard'
import { FoundBeers } from '@/features/collection/FoundBeers'
import { StoryCard } from '@/features/collection/StoryCard'
import { useWishes } from '@/features/collection/useWishes'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Screen } from '@/features/friends/Screen'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import { fillSeries, type FilledSeries } from './filledSeries'
import { LoadedSeries } from './LoadedSeries'
import { MissingBeer } from './MissingBeer'
import styles from './SeriesPage.module.css'
import { useSeries } from './useSeries'

const MISSING_FRAMES = 3

function whatRemains({ found, places, isComplete }: FilledSeries, { series }: Texts): string {
  if (isComplete) return series.full
  const missing = places.length - found
  return found === 0 ? series.toFind(missing) : series.remaining(missing)
}

function Beers({ series }: { readonly series: FilledSeries }) {
  const texts = useTexts()
  const { data: wishes = [] } = useWishes()
  const { places, found } = series
  return (
    <FoundBeers
      heading={whatRemains(series, texts)}
      count={texts.series.outOf(found, places.length)}
      ratio={found / places.length}
    >
      <ul className={styles.tiles}>
        {places.map(({ beer, owned }) => (
          <li key={beer.id}>
            {owned === undefined ? (
              <MissingBeer beer={beer} isWished={wishes.some(({ id }) => id === beer.id)} />
            ) : (
              <BeerCard beer={owned} />
            )}
          </li>
        ))}
      </ul>
    </FoundBeers>
  )
}

function GoneSeries() {
  const { series } = useTexts()
  return (
    <EmptyPanel
      picture={<GhostFrames count={MISSING_FRAMES} />}
      title={series.goneTitle}
      text={series.goneText}
    >
      <ButtonLink to={PATHS.series}>{series.seeAll}</ButtonLink>
    </EmptyPanel>
  )
}

export function SeriesPage() {
  const { series: texts, story } = useTexts()
  const { seriesId } = useParams()
  const known = useSeries().data?.find(({ id }) => id === seriesId)
  return (
    <Screen
      title={known === undefined ? texts.one : story.tell(known.title)}
      titleRef={focusOnMount}
      onBack={useGoBack(PATHS.series)}
    >
      <LoadedSeries>
        {(_, collection) =>
          known === undefined ? (
            <GoneSeries />
          ) : (
            <>
              <Beers series={fillSeries(known, collection)} />
              {known.story !== null && (
                <FoamPanel>
                  <StoryCard story={known.story} title={texts.why} />
                </FoamPanel>
              )}
            </>
          )
        }
      </LoadedSeries>
    </Screen>
  )
}

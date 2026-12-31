import { useParams } from 'react-router'
import { BeerCard } from '@/features/collection/BeerCard'
import { FoundBeers } from '@/features/collection/FoundBeers'
import { GhostFoundBeers } from '@/features/collection/GhostFoundBeers'
import { StoryCard } from '@/features/collection/StoryCard'
import { useWishes } from '@/features/collection/useWishes'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { EmptyCrate } from '@/features/friends/EmptyPictures'
import { Screen } from '@/features/friends/Screen'
import { ButtonLink } from '@/shared/components/Button/ButtonLink'
import { FoamPanel } from '@/shared/components/Foam/FoamPanel'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import { focusOnMount } from '@/shared/focusOnMount'
import type { Texts } from '@/shared/i18n/texts'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { useGoBack } from '@/shared/useGoBack'
import layoutStyles from '@/styles/layout.module.css'
import { fillSeries, type FilledSeries } from './filledSeries'
import { LoadedMemberSeries } from './LoadedMemberSeries'
import { LoadedSeries, type LoadedSeriesProps } from './LoadedSeries'
import { MissingBeer } from './MissingBeer'
import { shelvesPath } from './useArrangement'
import { useSeries } from './useSeries'

const GHOST_BEERS = 6

function whatRemains({ found, places, isComplete }: FilledSeries, { series }: Texts): string {
  if (isComplete) return series.full
  const missing = places.length - found
  return found === 0 ? series.toFind(missing) : series.remaining(missing)
}

type BeersProps = {
  readonly series: FilledSeries
  readonly heading: string | undefined
}

function Beers({ series, heading }: BeersProps) {
  const texts = useTexts()
  const { data: wishes = [] } = useWishes()
  const { places, found } = series
  return (
    <FoundBeers
      heading={heading ?? whatRemains(series, texts)}
      count={texts.series.outOf(found, places.length)}
      ratio={found / places.length}
    >
      <ul className={layoutStyles.beerTiles}>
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
    <EmptyPanel picture={<EmptyCrate />} title={series.goneTitle} text={series.goneText}>
      <ButtonLink to={PATHS.series}>{series.seeAll}</ButtonLink>
    </EmptyPanel>
  )
}

type OneSeriesProps = {
  readonly seriesId: string | undefined
  readonly member?: { readonly username: string; readonly crate: string }
}

export function OneSeries({ seriesId, member }: OneSeriesProps) {
  const { series: texts, story } = useTexts()
  const known = useSeries().data?.find(({ id }) => id === seriesId)
  const loading = (
    <Ghosts>
      <GhostFoundBeers count={known?.beers.length ?? GHOST_BEERS} />
    </Ghosts>
  )
  const showSeries: LoadedSeriesProps['children'] = (_, collection) =>
    known === undefined ? (
      <GoneSeries />
    ) : (
      <>
        <Beers series={fillSeries(known, collection)} heading={member?.crate} />
        {known.story !== null && (
          <FoamPanel>
            <StoryCard story={known.story} title={texts.why} />
          </FoamPanel>
        )}
      </>
    )
  return (
    <Screen
      title={known === undefined ? texts.one : story.tell(known.title)}
      titleRef={focusOnMount}
      onBack={useGoBack(shelvesPath(member?.username))}
    >
      {member === undefined ? (
        <LoadedSeries loading={loading}>{showSeries}</LoadedSeries>
      ) : (
        <LoadedMemberSeries username={member.username} loading={loading}>
          {showSeries}
        </LoadedMemberSeries>
      )}
    </Screen>
  )
}

export function SeriesPage() {
  return <OneSeries seriesId={useParams().seriesId} />
}

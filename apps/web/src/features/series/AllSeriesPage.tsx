import { Bookmark, Map } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'
import { GhostFrames } from '@/features/beers/FrameGrid'
import { findBreweries } from '@/features/breweries/foundBreweries'
import { useMappedBreweries } from '@/features/breweries/useMappedBreweries'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { useWishes } from '@/features/collection/useWishes'
import { EmptyPanel } from '@/features/friends/EmptyPanel'
import { Screen } from '@/features/friends/Screen'
import { NotificationBell } from '@/features/notifications/NotificationBell'
import type { Series } from '@/shared/api/client'
import { IconButton } from '@/shared/components/IconButton/IconButton'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import { CategoryPage } from './CategoryPage'
import { GhostShelves } from './GhostShelves'
import { LoadedSeries } from './LoadedSeries'
import { SeriesShelves } from './SeriesShelves'
import { useArrangement } from './useArrangement'
import { useCrates } from './useCrates'

const MISSING_FRAMES = 3

type EverySeriesProps = {
  readonly series: readonly Series[]
  readonly collection: readonly CollectedBeer[]
}

function EverySeries({ series, collection }: EverySeriesProps) {
  const { series: texts } = useTexts()
  const { data: wishes = [] } = useWishes()
  const { data: mapped = [] } = useMappedBreweries()
  const breweries = useMemo(() => findBreweries(mapped, collection), [mapped, collection])
  const crates = useCrates(series, collection)
  return (
    <>
      {series.length === 0 && (
        <EmptyPanel
          picture={<GhostFrames count={MISSING_FRAMES} />}
          title={texts.emptyTitle}
          text={texts.emptyText}
        />
      )}
      <SeriesShelves crates={crates} wishes={wishes} breweries={breweries} />
    </>
  )
}

function Shortcuts() {
  const { map, wishes } = useTexts()
  const navigate = useNavigate()
  return (
    <>
      <IconButton
        icon={Map}
        ariaLabel={map.ofBreweries}
        variant="highlighted"
        onClick={() => void navigate(PATHS.map)}
      />
      <IconButton
        icon={Bookmark}
        ariaLabel={wishes.title}
        variant="highlighted"
        onClick={() => void navigate(PATHS.wishes)}
      />
      <NotificationBell />
    </>
  )
}

export function AllSeriesPage() {
  const { series: texts } = useTexts()
  const { category } = useArrangement()
  if (category !== null) return <CategoryPage category={category} />
  return (
    <Screen title={texts.title} aside={<Shortcuts />}>
      <LoadedSeries loading={<GhostShelves />}>
        {(loaded, collection) => <EverySeries series={loaded} collection={collection} />}
      </LoadedSeries>
    </Screen>
  )
}

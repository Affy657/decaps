import { Bookmark, Map, Package } from 'lucide-react'
import { BeerPicture } from '@/features/beers/BeerPicture'
import { useWishes } from '@/features/collection/useWishes'
import { onShelf, type CollectedExtra } from '@/features/extras/collectedExtra'
import { useExtras } from '@/features/extras/useExtras'
import { useFoundBreweryCount } from '@/features/map/useMappedBreweries'
import { useSeries } from '@/features/series/useSeries'
import { useTexts } from '@/shared/i18n/useTexts'
import { PATHS } from '@/shared/paths'
import styles from './MyShelves.module.css'
import { ShelfCard } from './ShelfCard'

const SHOWN_CANS = 3

function LastCans({ extras }: { readonly extras: readonly CollectedExtra[] }) {
  return extras.slice(0, SHOWN_CANS).map((owned) => (
    <span key={owned.extra.id} className={styles.can}>
      <BeerPicture beer={onShelf(owned)} format={owned.extra.format} />
    </span>
  ))
}

export function MyShelves() {
  const texts = useTexts()
  const { data: extras = [] } = useExtras()
  const { data: wishes = [] } = useWishes()
  const { data: series = [] } = useSeries()
  const breweryCount = useFoundBreweryCount()
  const shelves = [
    {
      to: PATHS.extras,
      title: texts.extras.title,
      count: extras.length,
      picture: <LastCans extras={extras} />,
    },
    {
      to: PATHS.series,
      title: texts.series.title,
      count: series.length,
      picture: <Package className={styles.drawing} />,
    },
    {
      to: PATHS.breweries,
      title: texts.map.title,
      count: breweryCount,
      picture: <Map className={styles.drawing} />,
    },
    {
      to: PATHS.wishes,
      title: texts.wishes.card,
      count: wishes.length,
      picture: <Bookmark className={styles.drawing} />,
    },
  ].filter(({ count }) => count > 0)
  if (shelves.length === 0) return null
  return (
    <div className={styles.shelves}>
      {shelves.map((shelf) => (
        <ShelfCard key={shelf.to} {...shelf} />
      ))}
    </div>
  )
}

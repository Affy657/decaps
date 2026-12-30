import { lazy, Suspense } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { MappedBrewery, WishedBeer } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { useIsDrawn } from '@/shared/nearby/isDrawn'
import { PATHS } from '@/shared/paths'
import { countByCategory, sortCrates, type CrateCategory } from './arrangedCrates'
import { Crate } from './Crate'
import type { ShownCrate } from './crates'
import styles from './SeriesShelves.module.css'
import { Shelf } from './Shelf'
import { categoryPath } from './useArrangement'
import { WishedBeers } from './WishedBeers'

const MOST_CRATES = 8

const BreweriesInSight = lazy(async () => ({
  default: (await import('@/features/map/BreweriesInSight')).BreweriesInSight,
}))

type BreweriesProps = {
  readonly breweries: readonly MappedBrewery[]
  readonly collection: readonly CollectedBeer[]
}

function Breweries(props: BreweriesProps) {
  const isDrawn = useIsDrawn()
  return (
    <div className={styles.map}>
      {isDrawn && (
        <Suspense fallback={null}>
          <BreweriesInSight {...props} />
        </Suspense>
      )}
    </div>
  )
}

type SeriesShelvesProps = BreweriesProps & {
  readonly crates: readonly ShownCrate[]
  readonly wishes: readonly WishedBeer[]
}

export function SeriesShelves({ crates, wishes, breweries, collection }: SeriesShelvesProps) {
  const texts = useTexts()
  const shelves = countByCategory(crates)
  const infoOf = (category: CrateCategory, place: number) => {
    if (category === 'formats') return texts.series.formatsInfo
    return place === 0 ? texts.series.info : undefined
  }
  return (
    <ul className={styles.shelves}>
      {shelves.map(({ category, count }, place) => (
        <NearbyItem key={category} name={`shelf-${category}`} place={place}>
          <Shelf
            title={texts.series.categoryNames[category]}
            count={count}
            to={categoryPath(category)}
            info={infoOf(category, place)}
          >
            <ul className={styles.crates} aria-label={texts.series.categoryNames[category]}>
              {sortCrates(
                crates.filter((crate) => crate.category === category),
                'progress',
              )
                .slice(0, MOST_CRATES)
                .map((crate) => (
                  <li key={crate.id}>
                    <Crate crate={crate} />
                  </li>
                ))}
            </ul>
          </Shelf>
        </NearbyItem>
      ))}
      {wishes.length > 0 && (
        <NearbyItem name="shelf-wishes" place={shelves.length}>
          <Shelf title={texts.wishes.card} count={wishes.length} to={PATHS.wishes}>
            <WishedBeers wishes={wishes} />
          </Shelf>
        </NearbyItem>
      )}
      {breweries.length > 0 && (
        <NearbyItem name="shelf-breweries" place={Infinity}>
          <Shelf title={texts.map.title} count={breweries.length} to={PATHS.breweries}>
            <Breweries breweries={breweries} collection={collection} />
          </Shelf>
        </NearbyItem>
      )}
    </ul>
  )
}

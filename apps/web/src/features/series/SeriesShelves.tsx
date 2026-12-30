import { lazy, Suspense } from 'react'
import { countFound, type FoundBrewery } from '@/features/breweries/foundBreweries'
import type { WishedBeer } from '@/shared/api/client'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import { useIsDrawn } from '@/shared/nearby/isDrawn'
import { PATHS } from '@/shared/paths'
import { countByCategory, sortCrates, type CrateCategory } from './arrangedCrates'
import { Crate } from './Crate'
import type { ShownCrate } from './crates'
import styles from './SeriesShelves.module.css'
import { Shelf } from './Shelf'
import { ShelvedBreweries } from './ShelvedBreweries'
import { categoryPath } from './useArrangement'
import { WishedBeers } from './WishedBeers'

const MOST_CRATES = 8

const BreweriesInSight = lazy(async () => ({
  default: (await import('@/features/map/BreweriesInSight')).BreweriesInSight,
}))

type BreweriesProps = { readonly breweries: readonly FoundBrewery[] }

function SmallMap({ breweries }: BreweriesProps) {
  const isDrawn = useIsDrawn()
  return (
    <div className={styles.map}>
      {isDrawn && (
        <Suspense fallback={null}>
          <BreweriesInSight breweries={breweries} />
        </Suspense>
      )}
    </div>
  )
}

type SeriesShelvesProps = BreweriesProps & {
  readonly crates: readonly ShownCrate[]
  readonly wishes: readonly WishedBeer[]
}

export function SeriesShelves({ crates, wishes, breweries }: SeriesShelvesProps) {
  const texts = useTexts()
  const shelves = countByCategory(crates)
  const found = countFound(breweries)
  const infoOf = (category: CrateCategory, place: number) => {
    if (category === 'formats') return texts.series.formatsInfo
    return place === 0 ? texts.series.info : undefined
  }
  return (
    <ul className={styles.shelves}>
      {shelves.map(({ category, complete }, place) => (
        <NearbyItem key={category} name={`shelf-${category}`} place={place}>
          <Shelf
            title={texts.series.categoryNames[category]}
            count={complete}
            achievement={texts.series.completed(complete)}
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
        <>
          <NearbyItem name="shelf-breweries" place={Infinity}>
            <Shelf
              title={texts.breweries.title}
              count={found}
              achievement={texts.breweries.discovered(found)}
              to={PATHS.breweries}
            >
              <ShelvedBreweries breweries={breweries} />
            </Shelf>
          </NearbyItem>
          <NearbyItem name="shelf-map" place={Infinity}>
            <Shelf title={texts.map.ofBreweries} to={PATHS.map}>
              <SmallMap breweries={breweries} />
            </Shelf>
          </NearbyItem>
        </>
      )}
    </ul>
  )
}

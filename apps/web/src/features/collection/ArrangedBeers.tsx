import { useState, type ReactNode } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { ResultCount } from '@/shared/ResultCount'
import { useTexts } from '@/shared/i18n/useTexts'
import { NearbyItem } from '@/shared/nearby/NearbyItem'
import styles from './ArrangedBeers.module.css'
import { ArrangeSheet } from './ArrangeSheet'
import { BeerCard } from './BeerCard'
import { BeerRow } from './BeerRow'
import { searchBeers } from './beerSearch'
import type { CollectedBeer } from './collectedBeer'
import { filterBeers, type BeerOwner } from './collectionFilters'
import { CollectionHeader, type CollectionHeaderProps } from './CollectionHeader'
import { putFirst, sortBeers } from './collectionOrder'
import { CollectionToolbar } from './CollectionToolbar'
import type { CollectionLayout } from './collectionView'
import { FilterSheet } from './FilterSheet'
import { BEER_SHELF, type Shelf } from './shelf'
import { useCollectionView } from './useCollectionView'

const LAYOUTS = { cards: BeerCard, list: BeerRow }

type BeerChoice = {
  readonly title: string
  readonly first: readonly string[]
  readonly renderBeer: (beer: CollectedBeer, layout: CollectionLayout) => ReactNode
}

function openableBeer(beer: CollectedBeer, layout: CollectionLayout) {
  const Beer = LAYOUTS[layout]
  return <Beer beer={beer} />
}

type BeerListProps = {
  readonly beers: readonly CollectedBeer[]
  readonly layout: CollectionLayout
  readonly choice: BeerChoice | undefined
}

function BeerList({ beers, layout, choice }: BeerListProps) {
  const renderBeer = choice?.renderBeer ?? openableBeer
  return (
    <ul className={styles[layout]} aria-label={choice?.title}>
      {putFirst(beers, choice?.first ?? []).map((beer, place) => (
        <NearbyItem key={beer.id} name={beer.id} place={place}>
          {renderBeer(beer, layout)}
        </NearbyItem>
      ))}
    </ul>
  )
}

type ArrangedBeersProps = {
  readonly beers: readonly CollectedBeer[]
  readonly owner: BeerOwner
  readonly shelf?: Shelf
  readonly header: Omit<CollectionHeaderProps, 'children'>
  readonly choice?: BeerChoice
  readonly notice?: ReactNode
}

export function ArrangedBeers({
  beers,
  owner,
  shelf = BEER_SHELF,
  header,
  choice,
  notice,
}: ArrangedBeersProps) {
  const texts = useTexts()
  const { view, changeView, changeFilters, changeSearch, clear } = useCollectionView(shelf)
  const { noMatch } = shelf.wordsOf(texts)
  const [openSheet, setOpenSheet] = useState<'arrange' | 'filters' | null>(null)
  const foundBeers = searchBeers(filterBeers(beers, view.filters), view.search ?? '')
  const shownBeers = sortBeers(foundBeers, view.order)
  const isNarrowed = view.filters.length > 0 || (view.search ?? '') !== ''
  const closeSheet = () => setOpenSheet(null)

  return (
    <>
      <CollectionHeader {...header}>
        <CollectionToolbar
          shelf={shelf}
          beers={beers}
          filters={view.filters}
          search={view.search}
          onFilter={changeFilters}
          onSearch={changeSearch}
          onOpenArrange={() => setOpenSheet('arrange')}
          onOpenFilters={() => setOpenSheet('filters')}
        />
      </CollectionHeader>
      <div className={styles.content}>
        <ResultCount count={isNarrowed ? shownBeers.length : null} nothing={noMatch} />
        {notice}
        {shownBeers.length > 0 ? (
          <BeerList beers={shownBeers} layout={view.layout} choice={choice} />
        ) : (
          <div className={styles.noMatch}>
            <h2 className={styles.noMatchTitle}>{noMatch}</h2>
            <Button onClick={clear}>{texts.collection.clear}</Button>
          </div>
        )}
      </div>
      <ArrangeSheet
        open={openSheet === 'arrange'}
        orders={shelf.orders}
        view={view}
        onChange={changeView}
        onClose={closeSheet}
      />
      {shelf.isFilterable && (
        <FilterSheet
          open={openSheet === 'filters'}
          beers={beers}
          owner={owner}
          filters={view.filters}
          resultCount={shownBeers.length}
          onFilter={changeFilters}
          onClose={closeSheet}
        />
      )}
    </>
  )
}

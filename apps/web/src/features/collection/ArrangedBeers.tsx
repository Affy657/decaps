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
import { FilterGroups } from './FilterGroups'
import { SearchButton } from './SearchButton'
import { BEER_SHELF, type Shelf } from './shelf'
import { useCollectionView } from './useCollectionView'
import { useSearchToggle } from './useSearchToggle'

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
  readonly header: Omit<CollectionHeaderProps, 'children' | 'tools'>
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
  const { collection } = texts
  const { view, changeView, changeFilters, changeSearch, clear } = useCollectionView(shelf)
  const { noMatch, search: searchLabel } = shelf.wordsOf(texts)
  const search = useSearchToggle(view.search, changeSearch)
  const [isArranging, setIsArranging] = useState(false)
  const foundBeers = searchBeers(filterBeers(beers, view.filters), view.search ?? '')
  const shownBeers = sortBeers(foundBeers, view.order)
  const isNarrowed = view.filters.length > 0 || (view.search ?? '') !== ''
  const closeSheet = () => setIsArranging(false)

  return (
    <>
      <CollectionHeader
        {...header}
        tools={<SearchButton label={searchLabel} search={search} variant="highlighted" />}
      >
        <CollectionToolbar
          shelf={shelf}
          beers={beers}
          filters={view.filters}
          search={search}
          onFilter={changeFilters}
          onOpenArrange={() => setIsArranging(true)}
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
            <Button onClick={clear}>{collection.clear}</Button>
          </div>
        )}
      </div>
      <ArrangeSheet
        open={isArranging}
        title={shelf.isFilterable ? collection.arrangeAndFilter(0) : collection.arrange}
        orders={shelf.orders}
        view={view}
        onChange={changeView}
        onClose={closeSheet}
        footer={
          shelf.isFilterable ? (
            <>
              <Button variant="ghost" onClick={() => changeFilters(() => [])}>
                {collection.clear}
              </Button>
              <Button fullWidth onClick={closeSheet}>
                {collection.show(shownBeers.length)}
              </Button>
            </>
          ) : undefined
        }
      >
        {shelf.isFilterable && (
          <FilterGroups
            beers={beers}
            owner={owner}
            filters={view.filters}
            onFilter={changeFilters}
          />
        )}
      </ArrangeSheet>
    </>
  )
}

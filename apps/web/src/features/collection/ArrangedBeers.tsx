import { useState } from 'react'
import { Button } from '@/shared/components/Button/Button'
import { useTexts } from '@/shared/i18n/useTexts'
import styles from './ArrangedBeers.module.css'
import { ArrangeSheet } from './ArrangeSheet'
import { BeerCard } from './BeerCard'
import { BeerRow } from './BeerRow'
import { searchBeers } from './beerSearch'
import type { CollectedBeer } from './collectedBeer'
import { filterBeers, type BeerOwner } from './collectionFilters'
import { CollectionHeader, type CollectionHeaderProps } from './CollectionHeader'
import { sortBeers } from './collectionOrder'
import { CollectionToolbar } from './CollectionToolbar'
import type { CollectionLayout } from './collectionView'
import { FilterSheet } from './FilterSheet'
import { useCollectionView } from './useCollectionView'

const LAYOUTS = { cards: BeerCard, list: BeerRow }

type BeerListProps = {
  readonly beers: readonly CollectedBeer[]
  readonly layout: CollectionLayout
}

function BeerList({ beers, layout }: BeerListProps) {
  const Beer = LAYOUTS[layout]
  return (
    <ul className={styles[layout]}>
      {beers.map((beer) => (
        <li key={beer.id}>
          <Beer beer={beer} />
        </li>
      ))}
    </ul>
  )
}

type ArrangedBeersProps = {
  readonly beers: readonly CollectedBeer[]
  readonly owner: BeerOwner
  readonly header: Omit<CollectionHeaderProps, 'children'>
}

export function ArrangedBeers({ beers, owner, header }: ArrangedBeersProps) {
  const texts = useTexts()
  const { view, changeView, changeFilters, changeSearch, clear } = useCollectionView()
  const [openSheet, setOpenSheet] = useState<'arrange' | 'filters' | null>(null)
  const foundBeers = searchBeers(filterBeers(beers, view.filters), view.search ?? '')
  const shownBeers = sortBeers(foundBeers, view.order)
  const closeSheet = () => setOpenSheet(null)

  return (
    <>
      <CollectionHeader {...header}>
        <CollectionToolbar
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
        {shownBeers.length > 0 ? (
          <BeerList beers={shownBeers} layout={view.layout} />
        ) : (
          <div className={styles.noMatch}>
            <h2 className={styles.noMatchTitle}>{texts.collection.noMatchTitle}</h2>
            <Button onClick={clear}>{texts.collection.clear}</Button>
          </div>
        )}
      </div>
      <ArrangeSheet
        open={openSheet === 'arrange'}
        view={view}
        onChange={changeView}
        onClose={closeSheet}
      />
      <FilterSheet
        open={openSheet === 'filters'}
        beers={beers}
        owner={owner}
        filters={view.filters}
        resultCount={shownBeers.length}
        onFilter={changeFilters}
        onClose={closeSheet}
      />
    </>
  )
}

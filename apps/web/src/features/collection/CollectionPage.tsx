import { useState } from 'react'
import { OutageScreen } from '@/features/outage/OutageScreen'
import { Button } from '@/shared/components/Button/Button'
import { Bubbles } from '@/shared/components/Rays/Bubbles'
import { useTexts } from '@/shared/i18n/useTexts'
import { ArrangeSheet } from './ArrangeSheet'
import { BeerCard } from './BeerCard'
import { BeerRow } from './BeerRow'
import type { CollectedBeer, Collection } from './collectedBeer'
import { searchBeers } from './beerSearch'
import { filterBeers } from './collectionFilters'
import { CollectionHeader } from './CollectionHeader'
import { sortBeers } from './collectionOrder'
import styles from './CollectionPage.module.css'
import { CollectionToolbar } from './CollectionToolbar'
import type { CollectionLayout } from './collectionView'
import { EmptyCollection } from './EmptyCollection'
import { FilterSheet } from './FilterSheet'
import { LoadingCollection } from './LoadingCollection'
import { useCollection } from './useCollection'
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

function FilledCollection({ collection }: { readonly collection: Collection }) {
  const texts = useTexts()
  const { view, changeView, changeFilters, changeSearch, clear } = useCollectionView()
  const [openSheet, setOpenSheet] = useState<'arrange' | 'filters' | null>(null)
  const foundBeers = searchBeers(filterBeers(collection.beers, view.filters), view.search ?? '')
  const shownBeers = sortBeers(foundBeers, view.order)
  const closeSheet = () => setOpenSheet(null)

  return (
    <>
      <CollectionHeader
        title={texts.collection.beers(collection.beers.length)}
        progress={collection.progress}
      >
        <CollectionToolbar
          beers={collection.beers}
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
        beers={collection.beers}
        filters={view.filters}
        resultCount={shownBeers.length}
        onFilter={changeFilters}
        onClose={closeSheet}
      />
    </>
  )
}

function CollectionScreen() {
  const texts = useTexts()
  const { collection, problem, retry } = useCollection()
  if (collection === undefined && problem !== null) {
    return <OutageScreen problem={problem} onRetry={retry} />
  }
  if (collection === undefined) {
    return (
      <>
        <CollectionHeader title={texts.collection.loadingTitle} />
        <div className={styles.content}>
          <LoadingCollection />
        </div>
      </>
    )
  }
  if (collection.beers.length === 0) {
    return (
      <>
        <CollectionHeader title={texts.collection.beers(0)} progress={collection.progress} />
        <div className={styles.content}>
          <EmptyCollection />
        </div>
      </>
    )
  }
  return <FilledCollection collection={collection} />
}

export function CollectionPage() {
  return (
    <main>
      <div className={styles.bubbles}>
        <Bubbles moving />
      </div>
      <CollectionScreen />
    </main>
  )
}

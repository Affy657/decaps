import type { ReactNode } from 'react'
import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { filteredCollectionPath } from '@/features/collection/collectionView'
import { onShelf } from '@/features/extras/collectedExtra'
import { useExtras } from '@/features/extras/useExtras'
import { PATHS } from '@/shared/paths'
import { CollectionFigures } from './CollectionFigures'

const MY_PATHS = {
  beers: PATHS.collection,
  extras: PATHS.extras,
  format: filteredCollectionPath,
}

type MyFiguresProps = {
  readonly beers: readonly CollectedBeer[]
  readonly seriesFigure: ReactNode
}

export function MyFigures({ beers, seriesFigure }: MyFiguresProps) {
  const { data: extras } = useExtras()
  if (beers.length === 0 && (extras ?? []).length === 0) return null
  return (
    <CollectionFigures
      isMine
      beerCount={beers.length}
      formatCount={beers.flatMap(({ formats }) => formats).length}
      extraCount={extras?.length}
      beers={beers}
      cans={extras?.map(onShelf)}
      paths={MY_PATHS}
      seriesFigure={seriesFigure}
    />
  )
}

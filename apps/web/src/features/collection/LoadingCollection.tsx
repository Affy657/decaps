import type { ComponentType } from 'react'
import { FillingFrames } from '@/features/beers/FrameGrid'
import { Ghosts } from '@/shared/components/Ghosts/Ghosts'
import arranged from './ArrangedBeers.module.css'
import type { CollectionLayout } from './collectionView'
import { FillingRows } from './FillingRows'
import { LoadingHeader, type LoadingHeaderProps } from './LoadingHeader'
import styles from './LoadingCollection.module.css'
import { BEER_SHELF, type Shelf } from './shelf'
import { useCollectionView } from './useCollectionView'

const BEERS = 9

type FillingBeersProps = { readonly count: number }

function FillingCards({ count }: FillingBeersProps) {
  return (
    <div className={styles.cards}>
      <FillingFrames count={count} />
    </div>
  )
}

const LAYOUTS = { cards: FillingCards, list: FillingRows } satisfies Record<
  CollectionLayout,
  ComponentType<FillingBeersProps>
>

type LoadingBeersProps = {
  readonly text: string
  readonly shelf?: Shelf
}

export function LoadingBeers({ text, shelf = BEER_SHELF }: LoadingBeersProps) {
  const { view } = useCollectionView(shelf)
  const FillingBeers = LAYOUTS[view.layout]
  return (
    <Ghosts text={text}>
      <FillingBeers count={BEERS} />
    </Ghosts>
  )
}

type LoadingCollectionProps = LoadingBeersProps & {
  readonly header: Omit<LoadingHeaderProps, 'shelf'>
}

export function LoadingCollection({ header, text, shelf = BEER_SHELF }: LoadingCollectionProps) {
  return (
    <>
      <LoadingHeader {...header} shelf={shelf} />
      <div className={arranged.content}>
        <LoadingBeers text={text} shelf={shelf} />
      </div>
    </>
  )
}

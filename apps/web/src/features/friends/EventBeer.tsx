import type { ReactNode } from 'react'
import { BeerFrame, type BeerFrameProps } from '@/features/beers/BeerFrame'
import styles from './EventBeer.module.css'

type EventBeerProps = Pick<BeerFrameProps, 'beer' | 'format'> & {
  readonly note?: ReactNode
  readonly children?: ReactNode
}

export function EventBeer({ beer, format, note, children }: EventBeerProps) {
  return (
    <span className={styles.line}>
      <span className={styles.picture}>
        <BeerFrame beer={beer} format={format} />
      </span>
      <span className={styles.words}>
        <span className={styles.name}>{beer.name}</span>
        {note}
      </span>
      {children}
    </span>
  )
}

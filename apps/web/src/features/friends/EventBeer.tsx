import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { BeerFrame, type BeerFrameProps } from '@/features/beers/BeerFrame'
import textStyles from '@/styles/text.module.css'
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
        <span className={clsx(textStyles.clamped, styles.name)}>{beer.name}</span>
        {note}
      </span>
      {children}
    </span>
  )
}

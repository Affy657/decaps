import type { ReactNode } from 'react'
import type { Rating } from '@/shared/domain/rating'
import { BeerFrame, type BeerFrameProps } from './BeerFrame'
import styles from './BeerTile.module.css'
import { OpenedBeer } from './OpenedBeer'
import { RatingCap } from './RatingCap'

type BeerTileProps = BeerFrameProps & {
  readonly rating: Rating | null
  readonly opens?: string
  readonly children?: ReactNode
}

export function BeerTile({ beer, format, rating, opens, children }: BeerTileProps) {
  return (
    <span aria-hidden="true">
      <OpenedBeer beer={opens}>
        <span className={styles.picture}>
          <BeerFrame beer={beer} format={format} />
          {children}
          {rating !== null && (
            <span className={styles.rating}>
              <RatingCap rating={rating} place="card" />
            </span>
          )}
        </span>
      </OpenedBeer>
      <span className={styles.name}>{beer.name}</span>
    </span>
  )
}

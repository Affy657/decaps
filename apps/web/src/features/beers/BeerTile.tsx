import type { ReactNode } from 'react'
import type { BeerColor } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import type { Rating } from '@/shared/domain/rating'
import { BeerFrame } from './BeerFrame'
import styles from './BeerTile.module.css'
import { RatingCap } from './RatingCap'

type BeerTileProps = {
  readonly name: string
  readonly photo?: string | null
  readonly color: BeerColor | null
  readonly format: BeerFormat
  readonly rating: Rating | null
  readonly children?: ReactNode
}

export function BeerTile({ name, photo = null, color, format, rating, children }: BeerTileProps) {
  return (
    <span aria-hidden="true">
      <span className={styles.picture}>
        <BeerFrame name={name} photo={photo} color={color} format={format} />
        {children}
        {rating !== null && (
          <span className={styles.rating}>
            <RatingCap rating={rating} place="card" />
          </span>
        )}
      </span>
      <span className={styles.name}>{name}</span>
    </span>
  )
}

import type { ReactNode } from 'react'
import type { Rating } from '@/shared/domain/rating'
import { BeerFrame, type BeerFrameProps } from './BeerFrame'
import styles from './RatedFrame.module.css'
import { RatingCap } from './RatingCap'

export type RatedFrameProps = BeerFrameProps & {
  readonly rating: Rating | null
  readonly children?: ReactNode
}

export function RatedFrame({ beer, format, rating, children }: RatedFrameProps) {
  return (
    <span className={styles.picture}>
      <BeerFrame beer={beer} format={format} />
      {children}
      {rating !== null && (
        <span className={styles.rating}>
          <RatingCap rating={rating} place="card" />
        </span>
      )}
    </span>
  )
}

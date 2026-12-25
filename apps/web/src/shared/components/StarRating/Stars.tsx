import { clsx } from 'clsx'
import { Star } from 'lucide-react'
import { useState } from 'react'
import { MAX_RATING, starFill, type Rating } from '../../domain/rating'
import styles from './Stars.module.css'

const STAR_POSITIONS = Array.from({ length: MAX_RATING }, (_, index) => index + 1)

type StarsProps = {
  readonly value: Rating | null
  readonly finger?: 'away' | 'pressing' | 'sliding'
}

function useFullStarsBefore(value: Rating | null): number {
  const [last, setLast] = useState({ value, before: value })
  if (last.value !== value) setLast({ value, before: last.value })
  return Math.floor(last.before ?? 0)
}

export function Stars({ value, finger }: StarsProps) {
  const fullBefore = useFullStarsBefore(value)
  const isTouched = finger === 'pressing' || finger === 'sliding'
  const touched = isTouched && value !== null ? Math.ceil(value) : null
  const rankOf = (position: number) =>
    finger === 'sliding' ? 0 : Math.max(0, position - fullBefore - 1)

  return (
    <span
      className={clsx(styles.stars, finger !== undefined && styles.interactive)}
      aria-hidden="true"
    >
      {STAR_POSITIONS.map((position) => (
        <span
          key={position}
          data-star={position}
          className={clsx(
            styles.star,
            styles[starFill(value, position)],
            position === touched && styles.touched,
          )}
          style={{ '--star-rank': rankOf(position) }}
        >
          <Star className={styles.fill} />
          <Star className={styles.outline} />
        </span>
      ))}
    </span>
  )
}

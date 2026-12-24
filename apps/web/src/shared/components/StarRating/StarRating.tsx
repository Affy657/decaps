import { clsx } from 'clsx'
import { Star } from 'lucide-react'
import type { ChangeEvent } from 'react'
import {
  MAX_RATING,
  MIN_RATING,
  ratingAfterTap,
  starFill,
  toRating,
  type Rating,
} from '../../domain/rating'
import styles from './StarRating.module.css'

const STAR_POSITIONS = Array.from({ length: MAX_RATING }, (_, index) => index + 1)
const RANGE_STEP = 0.5

type StarRatingProps = {
  readonly value: Rating | null
  readonly ariaLabel: string
  readonly formatValue: (rating: Rating) => string
  readonly onChange?: (rating: Rating) => void
}

type StarsProps = {
  readonly value: Rating | null
  readonly onTap?: (position: number) => void
}

function Stars({ value, onTap }: StarsProps) {
  return (
    <span className={styles.stars} aria-hidden="true">
      {STAR_POSITIONS.map((position) => (
        <span
          key={position}
          role="presentation"
          data-star={position}
          className={clsx(styles.star, styles[starFill(value, position)])}
          onClick={onTap === undefined ? undefined : () => onTap(position)}
        >
          <Star className={styles.fill} />
          <Star className={styles.outline} />
        </span>
      ))}
    </span>
  )
}

export function StarRating({ value, ariaLabel, formatValue, onChange }: StarRatingProps) {
  const valueText = value === null ? undefined : formatValue(value)

  if (onChange === undefined) {
    return (
      <span role="img" aria-label={`${ariaLabel} : ${valueText ?? ''}`.trim()}>
        <Stars value={value} />
      </span>
    )
  }

  const select = (rating: Rating | null) => {
    if (rating !== null) onChange(rating)
  }

  const selectFromKeyboard = (event: ChangeEvent<HTMLInputElement>) =>
    select(toRating(event.target.valueAsNumber))

  return (
    <div className={styles.interactive}>
      <Stars value={value} onTap={(position) => select(ratingAfterTap(value, position))} />
      <input
        className={styles.range}
        type="range"
        min={MIN_RATING}
        max={MAX_RATING}
        step={RANGE_STEP}
        value={value ?? MIN_RATING}
        aria-label={ariaLabel}
        aria-valuetext={valueText}
        onChange={selectFromKeyboard}
      />
    </div>
  )
}

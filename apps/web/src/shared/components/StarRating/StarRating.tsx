import { clsx } from 'clsx'
import { Star } from 'lucide-react'
import type { ChangeEvent, PointerEvent } from 'react'
import {
  MAX_RATING,
  MIN_RATING,
  ratingAt,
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

function Stars({ value }: { readonly value: Rating | null }) {
  return (
    <span className={styles.stars} aria-hidden="true">
      {STAR_POSITIONS.map((position) => (
        <span key={position} className={clsx(styles.star, styles[starFill(value, position)])}>
          <Star className={styles.outline} />
          <Star className={styles.fill} />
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

  const selectFromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    if (width > 0) onChange(ratingAt((event.clientX - left) / width))
  }

  const selectWhileDragging = (event: PointerEvent<HTMLDivElement>) => {
    if (event.buttons > 0) selectFromPointer(event)
  }

  const selectFromKeyboard = (event: ChangeEvent<HTMLInputElement>) => {
    const rating = toRating(event.target.valueAsNumber)
    if (rating !== null) onChange(rating)
  }

  return (
    <div
      className={styles.interactive}
      onPointerDown={selectFromPointer}
      onPointerMove={selectWhileDragging}
    >
      <Stars value={value} />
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

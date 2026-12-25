import { clsx } from 'clsx'
import { Star } from 'lucide-react'
import type { ChangeEvent, MouseEvent, Ref } from 'react'
import {
  MAX_RATING,
  MIN_RATING,
  ratingAfterTap,
  starFill,
  toRating,
  type Rating,
} from '../../domain/rating'
import { vibrate } from '../../feedback/vibrations'
import styles from './StarRating.module.css'

const STAR_POSITIONS = Array.from({ length: MAX_RATING }, (_, index) => index + 1)
const RANGE_STEP = 0.5

type StarRatingProps = {
  readonly rangeRef?: Ref<HTMLInputElement>
  readonly value: Rating | null
  readonly ariaLabel: string
  readonly formatValue: (rating: Rating | null) => string
  readonly onChange?: (rating: Rating) => void
}

type StarsProps = {
  readonly value: Rating | null
  readonly onTap?: (position: number) => void
}

function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

function Stars({ value, onTap }: StarsProps) {
  return (
    <span className={styles.stars} aria-hidden="true">
      {STAR_POSITIONS.map((position) => {
        const className = clsx(styles.star, styles[starFill(value, position)])
        const drawing = (
          <>
            <Star className={styles.fill} />
            <Star className={styles.outline} />
          </>
        )
        if (onTap === undefined) {
          return (
            <span key={position} className={className}>
              {drawing}
            </span>
          )
        }
        return (
          <button
            key={position}
            type="button"
            tabIndex={-1}
            data-star={position}
            className={className}
            onMouseDown={keepFocus}
            onClick={() => onTap(position)}
          >
            {drawing}
          </button>
        )
      })}
    </span>
  )
}

export function StarRating({ value, ariaLabel, formatValue, onChange, rangeRef }: StarRatingProps) {
  const valueText = formatValue(value)

  if (onChange === undefined) {
    return (
      <span role="img" aria-label={`${ariaLabel} : ${valueText}`}>
        <Stars value={value} />
      </span>
    )
  }

  const select = (rating: Rating | null) => {
    if (rating === null) return
    vibrate('tap')
    onChange(rating)
  }

  const selectFromKeyboard = (event: ChangeEvent<HTMLInputElement>) =>
    select(toRating(event.target.valueAsNumber))

  return (
    <div className={styles.interactive}>
      <Stars value={value} onTap={(position) => select(ratingAfterTap(value, position))} />
      <input
        ref={rangeRef}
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

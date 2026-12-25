import { clsx } from 'clsx'
import type { ChangeEvent, MouseEvent, Ref } from 'react'
import { MAX_RATING, toRating, type Rating } from '../../domain/rating'
import { vibrate } from '../../feedback/vibrations'
import { Cap } from '../Cap/Cap'
import { Stars } from '../StarRating/Stars'
import styles from './RatingInput.module.css'
import { useRatingSlide } from './useRatingSlide'

const RANGE_STEP = 0.5

type RatingInputProps = {
  readonly rangeRef?: Ref<HTMLInputElement>
  readonly value: Rating | null
  readonly ariaLabel: string
  readonly formatValue: (rating: Rating | null) => string
  readonly formatCap: (rating: Rating | null) => string
  readonly capAtRest?: boolean
  readonly onChange: (rating: Rating | null) => void
}

function keepFocus(event: MouseEvent) {
  event.preventDefault()
}

export function RatingInput({
  value,
  ariaLabel,
  formatValue,
  formatCap,
  capAtRest = false,
  onChange,
  rangeRef,
}: RatingInputProps) {
  const { shown, fingerX, isPressed, isSliding, handlers } = useRatingSlide({ value, onChange })

  const selectFromKeyboard = (event: ChangeEvent<HTMLInputElement>) => {
    vibrate('tap')
    onChange(toRating(event.target.valueAsNumber))
  }

  const pressedFinger = isSliding ? 'sliding' : 'pressing'

  return (
    <div
      className={clsx(
        styles.rating,
        capAtRest ? styles.resting : styles.floating,
        isPressed && styles.pressed,
      )}
      style={{ '--finger-x': `${fingerX}px` }}
    >
      <div role="presentation" className={styles.slide} onMouseDown={keepFocus} {...handlers}>
        <Stars value={shown} finger={isPressed ? pressedFinger : 'away'} />
        <input
          ref={rangeRef}
          className={styles.range}
          type="range"
          min={0}
          max={MAX_RATING}
          step={RANGE_STEP}
          value={value ?? 0}
          aria-label={ariaLabel}
          aria-valuetext={formatValue(value)}
          onChange={selectFromKeyboard}
        />
      </div>
      <div className={styles.cap} aria-hidden="true">
        <Cap tone={shown === null ? 'open' : 'brown'}>
          <span className={clsx(shown === null && styles.unrated)}>{formatCap(shown)}</span>
        </Cap>
      </div>
    </div>
  )
}

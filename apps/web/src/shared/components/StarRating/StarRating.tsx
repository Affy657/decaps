import type { Rating } from '../../domain/rating'
import { Stars } from './Stars'

type StarRatingProps = {
  readonly value: Rating | null
  readonly ariaLabel: string
  readonly formatValue: (rating: Rating | null) => string
}

export function StarRating({ value, ariaLabel, formatValue }: StarRatingProps) {
  return (
    <span role="img" aria-label={`${ariaLabel} : ${formatValue(value)}`}>
      <Stars value={value} />
    </span>
  )
}

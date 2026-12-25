import type { Brand } from './brand'

export type Rating = Brand<number, 'Rating'>
export type StarFill = 'full' | 'half' | 'empty'

const RATING_STEP = 0.5

export const MIN_RATING = RATING_STEP
export const MAX_RATING = 5
const CLEARING_STARS = 0.15

function isRating(value: number): value is Rating {
  return value >= MIN_RATING && value <= MAX_RATING && Number.isInteger(value / RATING_STEP)
}

export const RATING_VALUES: readonly Rating[] = Array.from(
  { length: MAX_RATING / RATING_STEP },
  (_, index) => (index + 1) * RATING_STEP,
).filter(isRating)

export function toRating(value: number): Rating | null {
  return isRating(value) ? value : null
}

export function nearestRating(average: number): Rating | null {
  return toRating(Math.round(average / RATING_STEP) * RATING_STEP)
}

export function ratingAfterTap(current: Rating | null, position: number): Rating | null {
  const wholeStar = toRating(position)
  return current === wholeStar ? toRating(position - RATING_STEP) : wholeStar
}

export function ratingAlongStars(share: number): Rating | null {
  const stars = share * MAX_RATING
  if (stars < CLEARING_STARS) return null
  const halfStar = Math.ceil(stars / RATING_STEP) * RATING_STEP
  return toRating(Math.min(MAX_RATING, halfStar))
}

export function starFill(rating: Rating | null, position: number): StarFill {
  if (rating === null || rating <= position - 1) return 'empty'
  return rating >= position ? 'full' : 'half'
}

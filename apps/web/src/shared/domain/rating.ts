import type { Brand } from './brand'

export type Rating = Brand<number, 'Rating'>
export type StarFill = 'full' | 'half' | 'empty'

const RATING_STEP = 0.5

export const STAR_COUNT = 5

export const RATING_VALUES: readonly Rating[] = Array.from(
  { length: STAR_COUNT / RATING_STEP },
  (_, index) => ((index + 1) * RATING_STEP) as Rating,
)

export const MIN_RATING = RATING_STEP
export const MAX_RATING = STAR_COUNT

export function toRating(value: number): Rating | null {
  return RATING_VALUES.find((rating) => rating === value) ?? null
}

export function ratingAt(ratio: number): Rating {
  const steps = Math.ceil(ratio * RATING_VALUES.length)
  const index = Math.min(Math.max(steps, 1), RATING_VALUES.length) - 1
  return RATING_VALUES[index] as Rating
}

export function starFill(rating: Rating | null, position: number): StarFill {
  if (rating === null || rating <= position - 1) return 'empty'
  return rating >= position ? 'full' : 'half'
}

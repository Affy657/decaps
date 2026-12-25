import { describe, expect, it } from 'vitest'
import {
  nearestRating,
  RATING_VALUES,
  ratingAfterTap,
  ratingAlongStars,
  starFill,
  toRating,
} from './rating'

describe('toRating', () => {
  it.each([0.5, 1, 2.5, 4.5, 5])('accepts %d', (value) => {
    expect(toRating(value)).toBe(value)
  })

  it.each([0, -0.5, 5.5, 3.2, Number.NaN])('rejects %d', (value) => {
    expect(toRating(value)).toBeNull()
  })
})

describe('nearestRating', () => {
  it.each([
    [3.8, 4],
    [3.7, 3.5],
    [0.5, 0.5],
    [5, 5],
  ])('shows an average of %d as %d stars', (average, stars) => {
    expect(nearestRating(average)).toBe(stars)
  })
})

describe('RATING_VALUES', () => {
  it('lists the ten half-star steps in order', () => {
    expect(RATING_VALUES).toEqual([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])
  })
})

describe('ratingAfterTap', () => {
  it.each([
    [null, 3, 3],
    [2, 4, 4],
    [4, 4, 3.5],
    [3.5, 4, 4],
    [1, 1, 0.5],
    [0.5, 1, 1],
  ])('from %s, a tap on star %d gives %d', (current, position, expected) => {
    const rating = current === null ? null : toRating(current)
    expect(ratingAfterTap(rating, position)).toBe(expected)
  })
})

describe('ratingAlongStars', () => {
  it.each([
    [0.08, 0.5],
    [0.1, 0.5],
    [0.11, 1],
    [0.65, 3.5],
    [0.75, 4],
    [1, 5],
    [1.4, 5],
  ])('gives, at %d of the row, %d stars', (share, expected) => {
    expect(ratingAlongStars(share)).toBe(expected)
  })

  it.each([0.02, 0, -0.3])('clears the rating at %d of the row', (share) => {
    expect(ratingAlongStars(share)).toBeNull()
  })
})

describe('starFill', () => {
  it.each([
    [3.5, 1, 'full'],
    [3.5, 3, 'full'],
    [3.5, 4, 'half'],
    [3.5, 5, 'empty'],
    [null, 1, 'empty'],
  ] as const)('with rating %s, star %d is %s', (value, position, expected) => {
    const rating = value === null ? null : toRating(value)
    expect(starFill(rating, position)).toBe(expected)
  })
})

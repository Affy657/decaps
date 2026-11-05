import { describe, expect, it } from 'vitest'
import { RATING_VALUES, ratingAt, starFill, toRating } from './rating'

describe('toRating', () => {
  it.each([0.5, 1, 2.5, 4.5, 5])('accepts %d', (value) => {
    expect(toRating(value)).toBe(value)
  })

  it.each([0, -0.5, 5.5, 3.2, Number.NaN])('rejects %d', (value) => {
    expect(toRating(value)).toBeNull()
  })
})

describe('RATING_VALUES', () => {
  it('lists the ten half-star steps in order', () => {
    expect(RATING_VALUES).toEqual([0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5])
  })
})

describe('ratingAt', () => {
  it.each([
    [0, 0.5],
    [0.05, 0.5],
    [0.15, 1],
    [0.5, 2.5],
    [0.72, 4],
    [1, 5],
    [-0.2, 0.5],
    [1.4, 5],
  ])('maps a touch at %d of the width to %d stars', (ratio, expected) => {
    expect(ratingAt(ratio)).toBe(expected)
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

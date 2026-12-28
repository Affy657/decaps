import { describe, expect, it } from 'vitest'
import { waitIn } from './wait'

describe('waitIn', () => {
  it.each([
    [1, '1 min'],
    [60, '1 min'],
    [61, '2 min'],
    [3541, '1 h 00 min'],
    [3900, '1 h 05 min'],
    [86_400, '24 h 00 min'],
  ])('rounds %i seconds up to the minute', (seconds, wait) => {
    expect(waitIn(seconds)).toBe(wait)
  })
})

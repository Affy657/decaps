import { describe, expect, it } from 'vitest'
import { numberIn } from './typedNumber'

const LIMITS = { decimals: 1, highest: 100 }

describe('numberIn', () => {
  it.each([
    ['5', 5],
    ['5,5', 5.5],
    ['5.5', 5.5],
    [' 33 ', 33],
    ['5,50', 5.5],
    ['2,', 2],
    ['100', 100],
    ['0', 0],
  ])('reads "%s"', (typed, number) => {
    expect(numberIn(typed, LIMITS)).toBe(number)
  })

  it.each(['', ',5', '-1', '100,1', '5,55', '1e2', '5 5', 'cinq', '٣'])(
    'reads no number in "%s"',
    (typed) => {
      expect(numberIn(typed, LIMITS)).toBeNull()
    },
  )
})

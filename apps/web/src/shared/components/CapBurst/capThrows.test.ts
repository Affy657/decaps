import { describe, expect, it } from 'vitest'
import { CAP_THROWS } from './capThrows'

describe('CAP_THROWS', () => {
  it('throws the caps on both sides', () => {
    expect(CAP_THROWS.some(({ across }) => across < -20)).toBe(true)
    expect(CAP_THROWS.some(({ across }) => across > 20)).toBe(true)
  })

  it('lets every cap leave the screen before the burst ends', () => {
    for (const { late, rise, drop } of CAP_THROWS) expect(late + rise + drop).toBeLessThanOrEqual(1)
  })

  it('makes a cap fall as fast as it rose', () => {
    for (const { up, rise, drop } of CAP_THROWS) {
      expect((up + 110) / drop ** 2).toBeCloseTo(up / rise ** 2)
    }
  })
})

import { describe, expect, it } from 'vitest'
import { isUnknownTaste, toIntensity, toTaste, UNKNOWN_TASTE } from './taste'

const NOTHING = { bitter: null, sweet: null, sour: null, fruity: null, roasted: null }

describe('taste', () => {
  it('goes from one to five, in whole levels', () => {
    expect([1, 5].map(toIntensity)).toEqual([1, 5])
    expect([0, 6, 2.5].map(toIntensity)).toEqual([null, null, null])
  })

  it('reads the flavors that the member noted', () => {
    expect(toTaste({ ...NOTHING, bitter: 4, sour: 1 })).toEqual({ ...NOTHING, bitter: 4, sour: 1 })
  })

  it('is unknown until a flavor is noted', () => {
    expect(isUnknownTaste(UNKNOWN_TASTE)).toBe(true)
    expect(isUnknownTaste(toTaste({ ...NOTHING, roasted: 2 }))).toBe(false)
  })
})

import { describe, expect, it } from 'vitest'
import { followFingers } from './gesture'

const SIZE = { width: 400, height: 400 }
const VIEW = { x: 20_000, y: 14_000, scale: 0.1 }

describe('followFingers', () => {
  it('drags the map with one finger', () => {
    expect(
      followFingers(VIEW, SIZE, { from: [{ x: 100, y: 100 }], to: [{ x: 110, y: 80 }] }),
    ).toEqual({
      x: 19_900,
      y: 14_200,
      scale: 0.1,
    })
  })

  it('zooms with two fingers that move apart, around their middle', () => {
    const from = [
      { x: 150, y: 200 },
      { x: 250, y: 200 },
    ]
    const to = [
      { x: 100, y: 200 },
      { x: 300, y: 200 },
    ]
    const { x, y, scale } = followFingers(VIEW, SIZE, { from, to })
    expect([x, y]).toEqual([20_000, 14_000])
    expect(scale).toBeCloseTo(0.2)
  })

  it('stays still without a finger', () => {
    expect(followFingers(VIEW, SIZE, { from: [], to: [] })).toBe(VIEW)
  })
})

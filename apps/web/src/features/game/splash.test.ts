import { describe, expect, it } from 'vitest'
import { fallBack, splashAt } from './splash'

const place = { x: 200, y: 500, width: 80 }

describe('the splash of a caught cap', () => {
  it('leaves from both sides of the cap, upwards', () => {
    let drawn = 0
    const drops = splashAt(place, () => (drawn++ % 2 === 0 ? 0.2 : 0.8))
    expect(drops.length).toBeGreaterThan(4)
    drops.forEach(({ x, speedY }) => {
      expect(Math.abs(x - 200)).toBeLessThan(80)
      expect(speedY).toBeLessThan(0)
    })
    expect(new Set(drops.map(({ speedX }) => Math.sign(speedX)))).toEqual(new Set([-1, 1]))
  })

  it('falls back, then goes away', () => {
    const drops = splashAt(place, () => 0.5)
    const [later] = fallBack(drops, 0.1)
    expect(later?.speedY).toBeGreaterThan(drops[0]?.speedY ?? 0)
    expect(fallBack(drops, 1)).toEqual([])
  })
})

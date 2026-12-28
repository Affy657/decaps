import { describe, expect, it } from 'vitest'
import { nearestBubble } from './nearestBubble'

const SMALL = { x: 100, y: 200, size: 8 }
const BIG = { x: 140, y: 200, size: 20 }

describe('nearestBubble', () => {
  it('finds the bubble under the finger', () => {
    expect(nearestBubble({ x: 140, y: 200 }, [SMALL, BIG])).toBe(BIG)
  })

  it('forgives a finger that lands next to a small bubble', () => {
    expect(nearestBubble({ x: 100, y: 225 }, [SMALL])).toBe(SMALL)
  })

  it('takes the closest of two', () => {
    expect(nearestBubble({ x: 115, y: 200 }, [SMALL, BIG])).toBe(SMALL)
  })

  it('finds none when the finger is far', () => {
    expect(nearestBubble({ x: 100, y: 240 }, [SMALL, BIG])).toBeNull()
  })
})

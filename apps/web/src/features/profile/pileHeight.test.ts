import { describe, expect, it } from 'vitest'
import { pileHeight } from './pileHeight'

describe('pileHeight', () => {
  it('has one cap for each beer as long as every pile holds in ten caps', () => {
    expect(pileHeight(3, 7)).toBe(3)
    expect(pileHeight(10, 10)).toBe(10)
  })

  it('scales every pile on the tallest one, which has ten caps', () => {
    expect(pileHeight(60, 60)).toBe(10)
    expect(pileHeight(30, 60)).toBe(5)
  })

  it('keeps one cap for a small pile next to a huge one', () => {
    expect(pileHeight(1, 400)).toBe(1)
  })
})

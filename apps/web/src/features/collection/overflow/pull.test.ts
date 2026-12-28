import { describe, expect, it } from 'vitest'
import { foamHeightOf, isTooHard, stretchOf } from './pull'

const SMALL_PHONE = 568
const LARGE_PHONE = 956

describe('a pull on the page', () => {
  it('moves the page less and less', () => {
    expect(stretchOf(0)).toBe(0)
    const [first, second, third] = [stretchOf(100), stretchOf(200), stretchOf(300)] as const
    expect(first).toBeLessThan(100)
    expect(second - first).toBeLessThan(first)
    expect(third - second).toBeLessThan(second - first)
  })

  it('shows no foam at first, then lets it rise with the finger', () => {
    expect(foamHeightOf(80)).toBe(0)
    expect(foamHeightOf(200)).toBeGreaterThan(foamHeightOf(120))
  })

  it('is too hard at 40 % of a small screen, and never needs more than 300 pixels', () => {
    expect(isTooHard(227, SMALL_PHONE)).toBe(false)
    expect(isTooHard(228, SMALL_PHONE)).toBe(true)
    expect(isTooHard(300, LARGE_PHONE)).toBe(false)
    expect(isTooHard(301, LARGE_PHONE)).toBe(true)
  })
})

import { describe, expect, it } from 'vitest'
import { pileCaps } from './pileCaps'

describe('pileCaps', () => {
  it('stacks one cap for each beer, the lightest color on top', () => {
    const colors = [
      { color: 'black', beerCount: 1 },
      { color: 'blonde', beerCount: 2 },
      { color: 'white', beerCount: 1 },
      { color: 'amber', beerCount: 1 },
    ] as const
    expect(pileCaps(colors, 5)).toEqual(['blonde', 'blonde', 'amber', 'white', 'black'])
  })

  it('puts the beers without a color at the bottom', () => {
    const colors = [
      { color: null, beerCount: 1 },
      { color: 'black', beerCount: 1 },
    ] as const
    expect(pileCaps(colors, 2)).toEqual(['black', null])
  })

  it('has no cap without a beer', () => {
    expect(pileCaps([{ color: 'blonde', beerCount: 0 }], 12)).toEqual([])
  })

  it('scales every pile on the tallest one, which has 20 caps', () => {
    expect(pileCaps([{ color: 'blonde', beerCount: 60 }], 60)).toHaveLength(20)
    expect(pileCaps([{ color: 'blonde', beerCount: 30 }], 60)).toHaveLength(10)
  })

  it('stops at the height that the screen has room for', () => {
    expect(pileCaps([{ color: 'blonde', beerCount: 60 }], 60, 14)).toHaveLength(14)
    expect(pileCaps([{ color: 'blonde', beerCount: 30 }], 60, 14)).toHaveLength(7)
  })

  it('keeps one cap for a small collection next to a huge one', () => {
    expect(pileCaps([{ color: 'red', beerCount: 1 }], 400)).toEqual(['red'])
  })

  it('counts the beers by color, without going through them one by one', () => {
    const colors = [
      { color: 'black', beerCount: 5_000_000_000 },
      { color: 'blonde', beerCount: 15_000_000_000 },
    ] as const
    expect(pileCaps(colors, 20_000_000_000, 4)).toEqual(['blonde', 'blonde', 'blonde', 'black'])
  })

  it('shares the caps like the beers', () => {
    const colors = [
      { color: 'blonde', beerCount: 30 },
      { color: 'brown', beerCount: 30 },
    ] as const
    const caps = pileCaps(colors, 60)
    expect(caps.filter((color) => color === 'blonde')).toHaveLength(10)
    expect(caps.filter((color) => color === 'brown')).toHaveLength(10)
  })
})

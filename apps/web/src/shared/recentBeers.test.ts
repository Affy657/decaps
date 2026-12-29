import { afterEach, describe, expect, it } from 'vitest'
import { forgetRecentBeers, MOST_RECENT_BEERS, readRecentBeers, rememberBeer } from './recentBeers'

const CAN = { centiliters: 50, alcoholByVolume: 8 }

const keys = (count: number) => Array.from({ length: count }, (_, place) => `bobard-${place} can50`)

describe('the recent beers', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('starts empty', () => {
    expect(readRecentBeers()).toEqual([])
  })

  it('stays on the phone, the last one first', () => {
    rememberBeer('postiche bottle33')
    rememberBeer(CAN)
    expect(readRecentBeers()).toEqual([CAN, 'postiche bottle33'])
  })

  it('moves up a beer that comes back, instead of repeating it', () => {
    rememberBeer('postiche bottle33')
    rememberBeer(CAN)
    rememberBeer('postiche bottle33')
    rememberBeer({ alcoholByVolume: 8, centiliters: 50 })
    expect(readRecentBeers()).toEqual([CAN, 'postiche bottle33'])
  })

  it('keeps the last five', () => {
    const all = keys(MOST_RECENT_BEERS + 2)
    all.forEach((key) => rememberBeer(key))
    expect(readRecentBeers()).toEqual(all.toReversed().slice(0, MOST_RECENT_BEERS))
  })

  it('goes away', () => {
    rememberBeer(CAN)
    forgetRecentBeers()
    expect(readRecentBeers()).toEqual([])
    expect(localStorage).toHaveLength(0)
  })

  it.each(['{', '3', 'null', '{}'])('ignores what it cannot read: %s', (kept) => {
    localStorage.setItem('recent-beers', kept)
    expect(readRecentBeers()).toEqual([])
  })

  it('ignores a beer that it cannot read, and keeps no more than its figures', () => {
    const beers = [null, 3, { centiliters: 50 }, { ...CAN, drunkAt: 3 }, 'postiche bottle33']
    localStorage.setItem('recent-beers', JSON.stringify(beers))
    expect(readRecentBeers()).toEqual([CAN, 'postiche bottle33'])
  })
})

import { afterEach, describe, expect, it } from 'vitest'
import { forgetShownNumbers, keepShownNumber, readShownNumber } from './shownNumbers'

describe('the numbers last shown on this phone', () => {
  afterEach(() => localStorage.clear())

  it('knows none before the first one is shown', () => {
    expect(readShownNumber('beers')).toBeNull()
  })

  it('remembers each number on its own', () => {
    keepShownNumber('beers', 47)
    keepShownNumber('level', 6)
    keepShownNumber('beers', 48)
    expect(readShownNumber('beers')).toBe(48)
    expect(readShownNumber('level')).toBe(6)
  })

  it('forgets them all', () => {
    keepShownNumber('beers', 47)
    forgetShownNumbers()
    expect(readShownNumber('beers')).toBeNull()
  })

  it.each(['what', '[47]', '{"beers":"47"}', 'null'])('ignores %s', (kept) => {
    localStorage.setItem('shown-numbers', kept)
    expect(readShownNumber('beers')).toBeNull()
  })
})

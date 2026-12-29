import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from './collectedBeer'
import { formatPlacesOf } from './formatPlaces'
import { ownedBeer } from './testBeers'

describe('formatPlacesOf', () => {
  it('puts the known formats in order of volume, and tells which ones are owned', () => {
    const beer = toCollectedBeer(ownedBeer({ knownFormats: ['can50', 'bottle75', 'bottle33'] }))
    expect(formatPlacesOf(beer)).toEqual([
      { format: 'bottle33', isOwned: true },
      { format: 'can50', isOwned: false },
      { format: 'bottle75', isOwned: false },
    ])
  })
})

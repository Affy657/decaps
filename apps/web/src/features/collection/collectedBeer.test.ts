import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from './collectedBeer'
import { ownedBeer } from './testBeers'

describe('toCollectedBeer', () => {
  it('keeps the rating the member gave', () => {
    expect(toCollectedBeer(ownedBeer({ rating: 3.5 })).rating).toBe(3.5)
    expect(toCollectedBeer(ownedBeer({ rating: null })).rating).toBeNull()
  })

  it('keeps the photo of the catalog', () => {
    const catalogPhoto = { small: '/api/photos/a/small', large: '/api/photos/a/large' }
    expect(toCollectedBeer(ownedBeer({ catalogPhoto })).catalogPhoto).toEqual(catalogPhoto)
  })

  it('refuses a beer without a format, which cannot be in a collection', () => {
    expect(() => toCollectedBeer(ownedBeer({ formats: [] }))).toThrow('Postiche has no format')
  })
})

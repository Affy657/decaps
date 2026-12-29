import { describe, expect, it } from 'vitest'
import type { OwnedBeer } from '@/shared/api/client'
import { favoriteFormatOf, toCollectedBeer } from './collectedBeer'
import { beerWith, formatWith, ownedBeer } from './testBeers'

describe('toCollectedBeer', () => {
  it('keeps the rating the member gave', () => {
    expect(toCollectedBeer(ownedBeer({ rating: 3.5 })).rating).toBe(3.5)
    expect(toCollectedBeer(ownedBeer({ rating: null })).rating).toBeNull()
  })

  it('keeps the photo of the catalog', () => {
    const catalogPhoto = { small: '/api/photos/a/small', large: '/api/photos/a/large' }
    expect(toCollectedBeer(ownedBeer({ catalogPhoto })).catalogPhoto).toEqual(catalogPhoto)
  })

  it('asks for the photo that the catalog misses, except of an invented beer', () => {
    const missingPhotos = ['bottle33' as const]
    expect(toCollectedBeer(ownedBeer({ missingPhotos })).missingPhotos).toEqual(missingPhotos)
    const invented = ownedBeer({ name: 'Pipeau', missingPhotos })
    expect(toCollectedBeer(invented).missingPhotos).toEqual([])
  })

  it('asks for the facts that the page misses, the strength first', () => {
    const awaitedFields: OwnedBeer['awaitedFields'] = ['style', 'color', 'alcoholByVolume']
    expect(toCollectedBeer(ownedBeer({ awaitedFields })).awaitedFields).toEqual([
      'alcoholByVolume',
      'color',
      'style',
    ])
  })

  it('refuses a beer without a format, which cannot be in a collection', () => {
    expect(() => toCollectedBeer(ownedBeer({ formats: [] }))).toThrow('Postiche has no format')
  })
})

describe('favoriteFormatOf', () => {
  const formats = [formatWith('can33'), formatWith('bottle75')] as const

  it.each([
    ['the one that the member chose', 'bottle75', 'bottle75'],
    ['the first one, as long as none is chosen', null, 'can33'],
    ['the first one, once the chosen one is removed', 'can50', 'can33'],
  ] as const)('shows %s', (_, favoriteFormat, shown) => {
    expect(favoriteFormatOf(beerWith({ formats, favoriteFormat }))).toBe(shown)
  })
})

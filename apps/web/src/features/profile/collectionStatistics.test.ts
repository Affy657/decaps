import { describe, expect, it } from 'vitest'
import { beerWith, formatWith } from '@/features/collection/testBeers'
import { toRating } from '@/shared/domain/rating'
import { averageRatingOf, countColors, countFormats } from './collectionStatistics'

describe('averageRatingOf', () => {
  it('leaves out the beers without a rating, and keeps one decimal', () => {
    const beers = [toRating(4), toRating(3.5), toRating(3.5), null].map((rating) =>
      beerWith({ rating }),
    )
    expect(averageRatingOf(beers)).toBeCloseTo(3.7, 5)
  })

  it('is unknown until a beer is rated', () => {
    expect(averageRatingOf([beerWith({ rating: null })])).toBeNull()
  })
})

describe('countColors', () => {
  it('counts the beers of each color, and the ones whose color is not known', () => {
    const beers = (['blonde', 'blonde', null, 'black'] as const).map((color) => beerWith({ color }))
    expect(countColors(beers)).toEqual([
      { color: 'blonde', beerCount: 2 },
      { color: null, beerCount: 1 },
      { color: 'black', beerCount: 1 },
    ])
  })
})

describe('countFormats', () => {
  it('counts each format over all the beers, the most frequent first', () => {
    const beers = [
      beerWith({ formats: [formatWith('can50')] }),
      beerWith({ formats: [formatWith('can33'), formatWith('bottle33')] }),
      beerWith({ formats: [formatWith('bottle33')] }),
    ]
    expect(countFormats(beers)).toEqual([
      { format: 'bottle33', count: 2 },
      { format: 'can33', count: 1 },
      { format: 'can50', count: 1 },
    ])
  })
})

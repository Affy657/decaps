import { describe, expect, it } from 'vitest'
import { beerWith, formatWith } from '@/features/collection/testBeers'
import { toRating } from '@/shared/domain/rating'
import { commonBeersOf } from './commonBeers'

describe('commonBeersOf', () => {
  it('keeps the beers that we both have, with the rating of each', () => {
    const mine = [beerWith({ id: 'both', rating: toRating(4) }), beerWith({ id: 'mine' })]
    const theirs = [beerWith({ id: 'theirs' }), beerWith({ id: 'both', rating: toRating(2.5) })]
    expect(commonBeersOf(mine, theirs)).toEqual([{ beer: mine[0], myRating: 4, theirRating: 2.5 }])
  })

  it('keeps a beer that one of us did not rate', () => {
    const [common] = commonBeersOf([beerWith()], [beerWith({ rating: toRating(3) })])
    expect(common).toMatchObject({ myRating: null, theirRating: 3 })
  })

  it('starts with the last beer that I added', () => {
    const beers = ['01', '09', '05'].map((day) =>
      beerWith({ id: day, formats: [formatWith('bottle33', day)] }),
    )
    expect(commonBeersOf(beers, beers).map(({ beer }) => beer.id)).toEqual(['09', '05', '01'])
  })
})

import { describe, expect, it } from 'vitest'
import { toRating } from '@/shared/domain/rating'
import type { CollectedBeer } from './collectedBeer'
import { sortBeers, type CollectionOrder } from './collectionOrder'
import { beerWith, formatWith } from './testBeers'

const pipeau = beerWith({
  id: 'pipeau',
  name: 'Pipeau',
  alcoholByVolume: 8.4,
  rating: toRating(3),
  formats: [formatWith('can50', '03')],
})
const ecume = beerWith({
  id: 'ecume',
  name: 'Écume',
  alcoholByVolume: 4.5,
  rating: toRating(4.5),
  formats: [formatWith('bottle75', '01'), formatWith('can33', '09')],
})
const toc = beerWith({
  id: 'toc',
  name: 'Toc',
  alcoholByVolume: null,
  formats: [formatWith('bottle33', '05')],
})
const BEERS: readonly CollectedBeer[] = [pipeau, ecume, toc]

describe('sortBeers', () => {
  it.each<[CollectionOrder, string[]]>([
    ['newest', ['toc', 'pipeau', 'ecume']],
    ['oldest', ['ecume', 'pipeau', 'toc']],
    ['bestRated', ['ecume', 'pipeau', 'toc']],
    ['name', ['ecume', 'pipeau', 'toc']],
    ['strongest', ['pipeau', 'ecume', 'toc']],
    ['lightest', ['ecume', 'pipeau', 'toc']],
    ['largestFormat', ['ecume', 'pipeau', 'toc']],
  ])('sorts by %s', (order, ids) => {
    expect(sortBeers(BEERS, order).map(({ id }) => id)).toEqual(ids)
  })

  it('keeps the newest first between two equal beers', () => {
    const older = beerWith({ id: 'older', formats: [formatWith('can33', '01')] })
    const newer = beerWith({ id: 'newer', formats: [formatWith('can33', '02')] })
    expect(sortBeers([older, newer], 'bestRated').map(({ id }) => id)).toEqual(['newer', 'older'])
  })
})

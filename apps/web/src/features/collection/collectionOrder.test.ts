import { describe, expect, it } from 'vitest'
import { toRating } from '@/shared/domain/rating'
import type { CollectedBeer } from './collectedBeer'
import { putFirst, sortBeers, type CollectionOrder } from './collectionOrder'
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
    ['mostUnits', ['pipeau', 'ecume', 'toc']],
    ['fewestUnits', ['ecume', 'pipeau', 'toc']],
  ])('sorts by %s', (order, ids) => {
    expect(sortBeers(BEERS, order).map(({ id }) => id)).toEqual(ids)
  })

  it.each<[CollectionOrder, string[]]>([
    ['strongest', ['ecume', 'free', 'toc']],
    ['lightest', ['free', 'ecume', 'toc']],
    ['mostUnits', ['ecume', 'free', 'toc']],
    ['fewestUnits', ['free', 'ecume', 'toc']],
  ])('tells a beer without alcohol from one of unknown strength: %s', (order, ids) => {
    const free = beerWith({ id: 'free', alcoholByVolume: 0, formats: [formatWith('can33')] })
    expect(sortBeers([toc, free, ecume], order).map(({ id }) => id)).toEqual(ids)
  })

  it('compares the format that holds the most units, or the fewest', () => {
    const mixed = beerWith({ id: 'mixed', formats: [formatWith('can33'), formatWith('bottle75')] })
    const single = beerWith({ id: 'single', formats: [formatWith('can50')] })
    const small = beerWith({ id: 'small', formats: [formatWith('bottle25')] })
    const beers = [single, small, mixed]
    expect(sortBeers(beers, 'mostUnits').map(({ id }) => id)).toEqual(['mixed', 'single', 'small'])
    expect(sortBeers(beers, 'fewestUnits').map(({ id }) => id)).toEqual([
      'small',
      'mixed',
      'single',
    ])
  })

  it('keeps the newest first between two equal beers', () => {
    const older = beerWith({ id: 'older', formats: [formatWith('can33', '01')] })
    const newer = beerWith({ id: 'newer', formats: [formatWith('can33', '02')] })
    expect(sortBeers([older, newer], 'bestRated').map(({ id }) => id)).toEqual(['newer', 'older'])
  })
})

describe('putFirst', () => {
  it('starts with the chosen beers, in their own order, and leaves out those not shown', () => {
    const shown = putFirst(BEERS, ['toc', 'hidden', 'ecume'])
    expect(shown.map(({ id }) => id)).toEqual(['toc', 'ecume', 'pipeau'])
  })
})

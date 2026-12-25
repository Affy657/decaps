import { describe, expect, it } from 'vitest'
import { toRating } from '@/shared/domain/rating'
import { countByColor, filterBeers, stylesIn, type CollectionFilter } from './collectionFilters'
import { beerWith, formatWith } from './testBeers'

const amber = beerWith({
  id: 'amber',
  color: 'amber',
  style: 'ipa',
  alcoholByVolume: 6,
  rating: toRating(4.5),
  liked: true,
  formats: [formatWith('can33'), formatWith('bottle75')],
})
const blonde = beerWith({
  id: 'blonde',
  alcoholByVolume: 4.9,
  rating: toRating(3),
  formats: [formatWith('bottle33')],
})
const brown = beerWith({
  id: 'brown',
  color: 'brown',
  style: null,
  alcoholByVolume: 7.5,
  formats: [formatWith('keg500')],
})
const BEERS = [amber, blonde, brown]

describe('filterBeers', () => {
  it.each<[CollectionFilter[], string[]]>([
    [[], ['amber', 'blonde', 'brown']],
    [['amber'], ['amber']],
    [
      ['amber', 'brown'],
      ['amber', 'brown'],
    ],
    [['bottle'], ['amber', 'blonde']],
    [['bottle', 'cl33'], ['blonde']],
    [['moreThanOneLiter'], ['brown']],
    [['liked'], ['amber']],
    [['fourStars'], ['amber']],
    [['threeStars'], ['amber', 'blonde']],
    [['unrated'], ['brown']],
    [['light'], ['blonde']],
    [['medium'], ['amber']],
    [['strong'], ['brown']],
    [['amber', 'strong'], []],
    [['ipa'], ['amber']],
    [
      ['ipa', 'lager'],
      ['amber', 'blonde'],
    ],
    [['ipa', 'blonde'], []],
  ])('keeps the beers that match %j', (filters, ids) => {
    expect(filterBeers(BEERS, filters).map(({ id }) => id)).toEqual(ids)
  })

  it('leaves a beer of unknown strength out of every strength', () => {
    const unknown = beerWith({ alcoholByVolume: null })
    expect(filterBeers([unknown], ['light', 'medium', 'strong'])).toEqual([])
  })
})

describe('countByColor', () => {
  it('lists the colors of the collection, the most common first', () => {
    const beers = [amber, brown, blonde, { ...brown, id: 'other' }]
    expect(countByColor(beers, [])).toEqual([
      { color: 'brown', count: 2 },
      { color: 'blonde', count: 1 },
      { color: 'amber', count: 1 },
    ])
  })

  it('keeps a chosen color that has no beer left', () => {
    expect(countByColor([amber], ['red', 'bottle'])).toEqual([
      { color: 'amber', count: 1 },
      { color: 'red', count: 0 },
    ])
  })
})

describe('stylesIn', () => {
  it('lists the styles of the collection, in the order of the catalog', () => {
    expect(stylesIn([amber, brown, blonde], [])).toEqual(['lager', 'ipa'])
  })

  it('keeps a chosen style that has no beer left', () => {
    expect(stylesIn([blonde], ['stout', 'red'])).toEqual(['lager', 'stout'])
  })
})

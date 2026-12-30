import { describe, expect, it } from 'vitest'
import { toRating } from '@/shared/domain/rating'
import {
  countByColor,
  countByShortcut,
  filterBeers,
  sizesIn,
  STRENGTH_FILTERS,
  stylesIn,
  type CollectionFilter,
} from './collectionFilters'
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
    [['cl500'], ['brown']],
    [['bottle33'], ['blonde']],
    [
      ['bottle33', 'keg500'],
      ['blonde', 'brown'],
    ],
    [['bottle33', 'can'], []],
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
    [['upToOneUnit'], []],
    [['oneToTwoUnits'], ['amber', 'blonde']],
    [['moreThanTwoUnits'], ['amber', 'brown']],
    [['moreThanTwoUnits', 'cl33'], []],
  ])('keeps the beers that match %j', (filters, ids) => {
    expect(filterBeers(BEERS, filters).map(({ id }) => id)).toEqual(ids)
  })

  it('tells two formats of the same container and size apart', () => {
    const slim = beerWith({ id: 'slim', formats: [formatWith('slimCan33')] })
    const usual = beerWith({ id: 'usual', formats: [formatWith('can33')] })
    expect(filterBeers([slim, usual], ['slimCan33'])).toEqual([slim])
  })

  it('puts a beer without alcohol among the light ones', () => {
    const free = beerWith({ alcoholByVolume: 0 })
    expect(filterBeers([free], ['light'])).toEqual([free])
    expect(filterBeers([free], ['medium', 'strong'])).toEqual([])
  })

  it('finds the beers without alcohol, which hold 1.2% at most', () => {
    const beers = [0, 0.5, 1.2, 1.3, 5].map((strength) =>
      beerWith({ id: String(strength), alcoholByVolume: strength }),
    )
    expect(filterBeers(beers, ['alcoholFree']).map(({ id }) => id)).toEqual(['0', '0.5', '1.2'])
  })

  it('leaves a beer of unknown strength out of every strength', () => {
    const unknown = beerWith({ alcoholByVolume: null })
    expect(filterBeers([unknown], STRENGTH_FILTERS)).toEqual([])
  })
})

describe('the filters on alcohol units', () => {
  it.each<[CollectionFilter, string[]]>([
    ['upToOneUnit', ['none', 'one']],
    ['oneToTwoUnits', ['two']],
    ['moreThanTwoUnits', ['more']],
  ])('put each beer on one side only: %s', (filter, ids) => {
    const beers = [
      beerWith({ id: 'none', alcoholByVolume: 0, formats: [formatWith('can33')] }),
      beerWith({ id: 'one', alcoholByVolume: 5, formats: [formatWith('bottle25')] }),
      beerWith({ id: 'two', alcoholByVolume: 5, formats: [formatWith('can50')] }),
      beerWith({ id: 'more', alcoholByVolume: 5.4, formats: [formatWith('can50')] }),
      beerWith({ id: 'unknown', alcoholByVolume: null, formats: [formatWith('can50')] }),
    ]
    expect(filterBeers(beers, [filter]).map(({ id }) => id)).toEqual(ids)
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

describe('countByShortcut', () => {
  const free = beerWith({ id: 'free', alcoholByVolume: 0, color: 'blonde' })

  it('counts the liked beers, then those without alcohol', () => {
    expect(countByShortcut([free, amber, blonde], [])).toEqual([
      { shortcut: 'liked', count: 1 },
      { shortcut: 'alcoholFree', count: 1 },
    ])
  })

  it('leaves out what the collection does not have, unless it is chosen', () => {
    expect(countByShortcut([blonde], [])).toEqual([])
    expect(countByShortcut([blonde], ['liked'])).toEqual([{ shortcut: 'liked', count: 0 }])
  })

  it('counts among the other filters, and stays in its place at zero', () => {
    expect(countByShortcut([free, amber], ['blonde', 'liked'])).toEqual([
      { shortcut: 'liked', count: 0 },
      { shortcut: 'alcoholFree', count: 0 },
    ])
    expect(countByShortcut([free, amber], ['blonde'])).toEqual([
      { shortcut: 'liked', count: 0 },
      { shortcut: 'alcoholFree', count: 1 },
    ])
  })

  it('counts the beers without alcohol whatever the strength that is chosen', () => {
    expect(countByShortcut([free, brown], ['strong'])).toEqual([
      { shortcut: 'alcoholFree', count: 1 },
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

describe('sizesIn', () => {
  it('lists the sizes of the collection once each, from the smallest', () => {
    const can = beerWith({ formats: [formatWith('can33'), formatWith('can13')] })
    expect(sizesIn([brown, amber, blonde, can], [])).toEqual(['cl13.5', 'cl33', 'cl75', 'cl500'])
  })

  it('keeps a chosen size that has no beer left', () => {
    expect(sizesIn([blonde], ['cl75', 'red'])).toEqual(['cl33', 'cl75'])
  })
})

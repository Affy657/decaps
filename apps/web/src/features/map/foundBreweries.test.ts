import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { byCountry, countFound, findBreweries, isPlaced } from './foundBreweries'
import { breweryIn } from './testBreweries'

const owned = (...ids: readonly string[]) => ids.map((id) => toCollectedBeer(ownedBeer({ id })))

const BREWERIES = [
  breweryIn('Lille', 'Fable'),
  breweryIn('Lyon', 'Ruse', { beers: ['ruse blonde', 'ruse brune', 'ruse rousse'] }),
  breweryIn('Liège', 'Leurre', { country: 'be' }),
  breweryIn(null, 'Mirage', { country: 'be' }),
  breweryIn('Tokyo', 'Songe', { country: 'jp' }),
]

describe('findBreweries', () => {
  it('counts a brewery once one of its beers is mine, and puts it first', () => {
    const breweries = findBreweries(BREWERIES, owned('ruse brune', 'ruse blonde', 'elsewhere'))
    expect(countFound(breweries)).toBe(1)
    expect(breweries[0]).toMatchObject({
      name: 'Ruse',
      mine: [{ id: 'ruse blonde' }, { id: 'ruse brune' }],
    })
  })

  it('keeps a brewery that nobody has placed yet', () => {
    const breweries = findBreweries(BREWERIES, owned('mirage blonde'))
    expect(countFound(breweries)).toBe(1)
    expect(breweries.filter((brewery) => !isPlaced(brewery)).map(({ name }) => name)).toEqual([
      'Mirage',
    ])
  })
})

describe('byCountry', () => {
  it('starts with the countries where I found the most, then with the largest', () => {
    const countries = byCountry(findBreweries(BREWERIES, owned('songe blonde')))
    expect(
      countries.map(({ country, breweries, found }) => [country, found, breweries.length]),
    ).toEqual([
      ['jp', 1, 1],
      ['fr', 0, 2],
      ['be', 0, 2],
    ])
  })
})

import { describe, expect, it } from 'vitest'
import { findBreweries } from '@/features/breweries/foundBreweries'
import { breweryIn } from '@/features/breweries/testBreweries'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { byCountry, placeBreweries } from './placedBreweries'

const owned = (...ids: readonly string[]) => ids.map((id) => toCollectedBeer(ownedBeer({ id })))

const BREWERIES = [
  breweryIn('Lille', 'Fable'),
  breweryIn('Lyon', 'Ruse'),
  breweryIn('Liège', 'Leurre', { country: 'be' }),
  breweryIn(null, 'Mirage', { country: 'be' }),
  breweryIn('Tokyo', 'Songe', { country: 'jp' }),
]

describe('placeBreweries', () => {
  it('leaves out a brewery that nobody has placed yet', () => {
    expect(placeBreweries(findBreweries(BREWERIES, [])).map(({ name }) => name)).toEqual([
      'Fable',
      'Ruse',
      'Leurre',
      'Songe',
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

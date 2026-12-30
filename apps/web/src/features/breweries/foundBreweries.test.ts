import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { countFound, findBreweries, isFound } from './foundBreweries'
import { breweryIn } from './testBreweries'

const owned = (...ids: readonly string[]) => ids.map((id) => toCollectedBeer(ownedBeer({ id })))

const BREWERIES = [
  breweryIn('Lille', 'Fable'),
  breweryIn('Lyon', 'Ruse', { beers: ['ruse blonde', 'ruse brune', 'ruse rousse'] }),
  breweryIn(null, 'Mirage', { country: 'be' }),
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

  it('finds a brewery that nobody has placed yet', () => {
    const breweries = findBreweries(BREWERIES, owned('mirage blonde'))
    expect(breweries.filter(isFound).map(({ name }) => name)).toEqual(['Mirage'])
  })
})

import { describe, expect, it } from 'vitest'
import { findBreweries } from '@/features/breweries/foundBreweries'
import { breweryIn } from '@/features/breweries/testBreweries'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { toMap } from './projection'
import { startOf, viewOfCountry } from './startOfMap'
import { toScreen, type View } from './view'

const SIZE = { width: 400, height: 460 }
const LILLE = toMap({ latitude: 50.63, longitude: 3.06 })
const TOKYO = toMap({ latitude: 35.68, longitude: 139.69 })

const breweries = (...ids: readonly string[]) =>
  findBreweries(
    [breweryIn('Lille', 'Fable'), breweryIn('Tokyo', 'Songe', { country: 'jp' })],
    ids.map((id) => toCollectedBeer(ownedBeer({ id }))),
  )

const shows = (view: View | null, place: typeof LILLE) => {
  if (view === null) return false
  const { x, y } = toScreen(place, view, SIZE)
  return x >= 0 && y >= 0 && x <= SIZE.width && y <= SIZE.height
}

describe('startOf', () => {
  it('opens on France and Belgium', () => {
    const view = startOf(breweries('fable blonde', 'songe blonde'), null, SIZE)
    expect([shows(view, LILLE), shows(view, TOKYO)]).toEqual([true, false])
  })

  it('opens on my breweries when none of them is there', () => {
    const view = startOf(breweries('songe blonde'), null, SIZE)
    expect([shows(view, LILLE), shows(view, TOKYO)]).toEqual([false, true])
  })

  it.each([
    { kind: 'country', id: 'jp' },
    { kind: 'brewery', id: 'songe' },
  ] as const)('opens on the chosen $kind', (selection) => {
    expect(shows(startOf(breweries('fable blonde'), selection, SIZE), TOKYO)).toBe(true)
  })

  it('opens as usual when the choice no longer exists', () => {
    const gone = { kind: 'brewery', id: 'gone' } as const
    expect(startOf(breweries(), gone, SIZE)).toEqual(startOf(breweries(), null, SIZE))
  })
})

describe('viewOfCountry', () => {
  it('shows a country without any placed brewery', () => {
    expect(shows(viewOfCountry('be', breweries(), SIZE), LILLE)).toBe(true)
  })

  it('has nothing to show for a country too small to be drawn', () => {
    expect(viewOfCountry('bv', breweries(), SIZE)).toBeNull()
  })
})

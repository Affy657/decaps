import { describe, expect, it } from 'vitest'
import { breweryOf, draftOfBrewery, EMPTY_BREWERY, type BreweryDraft } from './brewery'
import { breweryWith } from './testReviews'

const FACTICE: BreweryDraft = {
  ...EMPTY_BREWERY,
  name: ' Brasserie  de la Factice ',
  country: 'be',
}

describe('breweryOf', () => {
  it('keeps the name and the country, and leaves the rest unknown', () => {
    expect(breweryOf(FACTICE)).toEqual({
      name: 'Brasserie de la Factice',
      country: 'be',
      city: null,
      coordinates: null,
      foundedIn: null,
      story: null,
    })
  })

  it('reads the city, the year and the story', () => {
    const story = { french: 'Trois\nsœurs.', english: ' Three sisters. ' }
    expect(breweryOf({ ...FACTICE, city: ' Gand ', foundedIn: ' 1897 ', story })).toMatchObject({
      city: 'Gand',
      foundedIn: 1897,
      story: { french: 'Trois sœurs.', english: 'Three sisters.' },
    })
  })

  it.each([
    ['50.15, 5.74', { latitude: 50.15, longitude: 5.74 }],
    [' -33.92487 18.42406 ', { latitude: -33.92487, longitude: 18.42406 }],
  ])('reads the place %s', (typed, coordinates) => {
    expect(breweryOf({ ...FACTICE, coordinates: typed })).toMatchObject({ coordinates })
  })

  it('gives back the place of a brewery that nobody corrected', () => {
    const coordinates = { latitude: 50.15, longitude: 5.74 }
    const brewery = breweryWith({ coordinates })
    expect(breweryOf(draftOfBrewery(brewery))).toMatchObject({ coordinates })
  })

  it.each<[string, Partial<BreweryDraft>]>([
    ['a place made of two numbers', { coordinates: '50.15' }],
    ['a place without letters', { coordinates: 'Faussebourg, 5.74' }],
    ['a latitude that exists', { coordinates: '91, 5.74' }],
    ['a longitude that exists', { coordinates: '50.15, 181' }],
    ['a name', { name: ' ' }],
    ['a country', { country: null }],
    ['a year made of four digits', { foundedIn: '97' }],
    ['a year that exists', { foundedIn: '0999' }],
    ['a year that is not in the far future', { foundedIn: '2100' }],
    ['a story in both languages', { story: { french: 'Trois sœurs.', english: '' } }],
    ['a short story', { story: { french: 'a'.repeat(601), english: 'Three sisters.' } }],
  ])('needs %s', (_, change) => {
    expect(breweryOf({ ...FACTICE, ...change })).toBeNull()
  })
})

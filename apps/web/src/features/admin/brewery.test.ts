import { describe, expect, it } from 'vitest'
import { breweryOf, EMPTY_BREWERY, type BreweryDraft } from './brewery'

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

  it.each<[string, Partial<BreweryDraft>]>([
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

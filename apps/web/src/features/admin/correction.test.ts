import { describe, expect, it } from 'vitest'
import { correctionOf, draftOf } from './correction'
import { addedBeerWith } from './testReviews'

const complete = {
  ...draftOf(addedBeerWith()),
  color: 'red',
  style: 'fruit',
  strength: '5,5',
} as const

describe('draftOf', () => {
  it('splits the typed name, the last word being the variant', () => {
    expect(draftOf(addedBeerWith({ name: 'La Factice Blonde' }))).toMatchObject({
      brand: 'La Factice',
      variant: 'Blonde',
    })
  })

  it('leaves the variant to fill when the name has one word', () => {
    expect(draftOf(addedBeerWith({ name: 'Pipeau' }))).toMatchObject({
      brand: 'Pipeau',
      variant: '',
    })
  })

  it('takes the variant that a member read off the end of the name', () => {
    const beer = addedBeerWith({ name: 'La Factice Sans alcool', variant: 'Sans alcool' })
    expect(draftOf(beer)).toMatchObject({ brand: 'La Factice', variant: 'Sans alcool' })
  })

  it('keeps the whole name as the brand when it does not end with the variant', () => {
    const beer = addedBeerWith({ name: 'Triple Pipeau', variant: 'triple' })
    expect(draftOf(beer)).toMatchObject({ brand: 'Triple Pipeau', variant: 'triple' })
  })

  it('keeps what the catalog already knows', () => {
    const beer = addedBeerWith({
      name: 'Houblon Fictif IPA',
      brand: 'Houblon Fictif',
      variant: 'IPA',
      style: 'ipa',
      color: 'blonde',
      alcoholByVolume: 6.2,
    })
    expect(draftOf(beer)).toEqual({
      brand: 'Houblon Fictif',
      variant: 'IPA',
      style: 'ipa',
      color: 'blonde',
      strength: '6.2',
    })
  })
})

describe('the strength of a beer without alcohol', () => {
  it('is written as zero, not left to fill', () => {
    expect(draftOf(addedBeerWith({ alcoholByVolume: 0 })).strength).toBe('0')
  })
})

describe('correctionOf', () => {
  it('names the beer after its brand and its variant', () => {
    expect(
      correctionOf({ ...complete, brand: ' Canular ', variant: ' Cerise ' }, addedBeerWith()),
    ).toEqual({
      name: 'Canular Cerise',
      brand: 'Canular',
      variant: 'Cerise',
      style: 'fruit',
      color: 'red',
      alcoholByVolume: 5.5,
    })
  })

  it('keeps a name that a member corrected, unless the admin changes the brand or the variant', () => {
    const beer = addedBeerWith({
      name: 'Canular Cerise Bio',
      brand: 'Canular',
      variant: 'Cerise',
      color: 'red',
    })
    const draft = { ...draftOf(beer), strength: '6' }
    expect(correctionOf(draft, beer)?.name).toBe('Canular Cerise Bio')
    expect(correctionOf({ ...draft, variant: 'Griotte' }, beer)?.name).toBe('Canular Griotte')
  })

  it('accepts a beer whose strength is not known', () => {
    expect(
      correctionOf({ ...complete, strength: ' ' }, addedBeerWith())?.alcoholByVolume,
    ).toBeNull()
  })

  it.each(['0', '0,0', '0.0'])('accepts a beer without alcohol, typed %s', (strength) => {
    expect(correctionOf({ ...complete, strength }, addedBeerWith())?.alcoholByVolume).toBe(0)
  })

  it.each([
    ['brand', { brand: ' ' }],
    ['variant', { variant: '' }],
    ['color', { color: null }],
    ['strength written in letters', { strength: 'cinq' }],
    ['strength with two decimals', { strength: '5,55' }],
    ['strength over 100', { strength: '101' }],
  ])('waits for a valid %s', (_, change) => {
    expect(correctionOf({ ...complete, ...change }, addedBeerWith())).toBeNull()
  })
})

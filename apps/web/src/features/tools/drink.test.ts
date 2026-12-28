import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { drinkIn, EMPTY_DRAFT, unitPriceOf, writtenChoice, choicesIn } from './drink'

const inFormat = (format: 'can50' | 'bottle33') => ({
  format,
  volumeCentiliters: 0,
  addedAt: '2026-12-01T20:00:00Z',
  correctableCode: null,
})

const POSTICHE = toCollectedBeer(
  ownedBeer({ alcoholByVolume: 5.5, formats: [inFormat('bottle33'), inFormat('can50')] }),
)
const UNKNOWN = toCollectedBeer(ownedBeer({ id: 'abat', name: 'Abat', alcoholByVolume: null }))

describe('the choices of a collection', () => {
  it('offers each format of each beer, by name', () => {
    const choices = choicesIn([POSTICHE, UNKNOWN])
    expect(choices.map(({ beer, format }) => [beer.name, format])).toEqual([
      ['Abat', 'bottle33'],
      ['Postiche', 'bottle33'],
      ['Postiche', 'can50'],
    ])
  })

  it('writes the volume and the strength of the choice', () => {
    const [unknown, small] = choicesIn([POSTICHE, UNKNOWN])
    expect(small && writtenChoice(small, String)).toEqual({
      choice: 'postiche bottle33',
      volume: '33',
      strength: '5.5',
    })
    expect(unknown && writtenChoice(unknown, String).strength).toBe('')
  })
})

describe('the drink in a draft', () => {
  it('reads the volume and the strength', () => {
    expect(drinkIn({ ...EMPTY_DRAFT, volume: '56,8', strength: '4,5' })).toEqual({
      centiliters: 56.8,
      alcoholByVolume: 4.5,
    })
  })

  it.each([
    ['', '5'],
    ['33', ''],
    ['0', '5'],
    ['5001', '5'],
    ['33', '101'],
  ])('is missing with %s cl at %s%%', (volume, strength) => {
    expect(drinkIn({ ...EMPTY_DRAFT, volume, strength })).toBeNull()
  })
})

describe('the price of a unit of alcohol', () => {
  it('shares the price between the units', () => {
    expect(unitPriceOf(2.5, { centiliters: 50, alcoholByVolume: 5 })).toBe(1.25)
  })

  it('does not exist without alcohol', () => {
    expect(unitPriceOf(2.5, { centiliters: 50, alcoholByVolume: 0 })).toBeNull()
  })
})

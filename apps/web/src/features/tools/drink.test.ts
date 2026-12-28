import { describe, expect, it } from 'vitest'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { ownedBeer } from '@/features/collection/testBeers'
import { choicesIn, drinkIn, EMPTY_DRAFT, writtenChoice } from './drink'

const addedOn = (day: string, format: 'can50' | 'bottle33' = 'bottle33') => ({
  format,
  volumeCentiliters: 0,
  addedAt: `2026-12-${day}T20:00:00Z`,
  correctableCode: null,
})

const POSTICHE = toCollectedBeer(
  ownedBeer({ alcoholByVolume: 5.5, formats: [addedOn('01'), addedOn('20', 'can50')] }),
)
const UNKNOWN = toCollectedBeer(
  ownedBeer({ id: 'abat', name: 'Abat', alcoholByVolume: null, formats: [addedOn('10')] }),
)

describe('the choices of a collection', () => {
  it('offers each format of each beer, the last one added first', () => {
    const choices = choicesIn([POSTICHE, UNKNOWN])
    expect(choices.map(({ beer, format }) => [beer.name, format])).toEqual([
      ['Postiche', 'can50'],
      ['Abat', 'bottle33'],
      ['Postiche', 'bottle33'],
    ])
  })

  it('writes the volume and the strength of the choice', () => {
    const [large, unknown] = choicesIn([POSTICHE, UNKNOWN])
    expect(large && writtenChoice(large, String)).toEqual({
      choice: 'postiche can50',
      volume: '50',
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

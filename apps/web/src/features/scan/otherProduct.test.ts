import { describe, expect, it } from 'vitest'
import type { Gtin } from '@/shared/domain/gtin'
import { otherProductOf, phraseOf } from './otherProduct'

describe('otherProductOf', () => {
  it.each([
    ['09782000000014', 'book'],
    ['09791000000008', 'book'],
    ['09772000000003', 'anything'],
  ])('is sure that %s is not a beer, but %s', (gtin, kind) => {
    expect(otherProductOf(gtin as Gtin)).toEqual({ kind, isSure: true })
  })

  it.each([
    ['08076800195057', 'pasta'],
    ['03038359012594', 'pasta'],
    ['03068320124544', 'water'],
    ['08718951508507', 'toothpaste'],
    ['03574661574042', 'shampoo'],
    ['03133200057134', 'toiletPaper'],
    ['03065890153585', 'petFood'],
    ['08000500310427', 'anything'],
  ])('guesses from its maker that %s is %s', (gtin, kind) => {
    expect(otherProductOf(gtin as Gtin)).toEqual({ kind, isSure: false })
  })

  it.each([
    ['an unknown maker', '02000000000015'],
    ['a maker of energy drinks', '09002490100070'],
    ['a short code that holds the digits of a book', '00000097820000'],
    ['a code that holds the digits of a maker further on', '00307683201245'],
  ])('says nothing of %s', (_, gtin) => {
    expect(otherProductOf(gtin as Gtin)).toBeNull()
  })
})

describe('phraseOf', () => {
  const PHRASES = ['The first one.', 'The second one.']

  it('changes with the scan', () => {
    expect(phraseOf(PHRASES, '0a7f63bb-3c5c-4f1c-9d2b-6f6a6f1d2c3e')).toBe('The first one.')
    expect(phraseOf(PHRASES, '1a7f63bb-3c5c-4f1c-9d2b-6f6a6f1d2c3e')).toBe('The second one.')
  })

  it('always finds the only one', () => {
    expect(phraseOf(['The only one.'], 'fa7f63bb-3c5c-4f1c-9d2b-6f6a6f1d2c3e')).toBe(
      'The only one.',
    )
  })
})

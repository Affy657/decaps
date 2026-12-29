import { describe, expect, it } from 'vitest'
import { contentOf, EMPTY_DRAFT, fullNameOf, type Draft } from './draft'

const NOTHING_READ = { variant: null, alcoholByVolume: null, origin: null }
const KNOWN = {
  id: 'canular',
  name: 'Canular Cerise',
  color: 'red',
  alcoholByVolume: 4.5,
  catalogPhoto: null,
} as const
const draftWith = (changes: Partial<Draft>): Draft => ({
  ...EMPTY_DRAFT,
  name: 'Bobard',
  format: 'can33',
  ...changes,
})

describe('fullNameOf', () => {
  it('ends with the version', () => {
    expect(fullNameOf(draftWith({ variant: ' Ambrée ' }))).toBe('Bobard Ambrée')
  })

  it('does not say twice a version that the name already holds', () => {
    expect(fullNameOf(draftWith({ name: 'Bobard Ambrée', variant: 'ambree' }))).toBe(
      'Bobard Ambrée',
    )
  })

  it('leaves the version out when the whole would be too long', () => {
    const name = 'B'.repeat(75)
    expect(fullNameOf(draftWith({ name, variant: 'Ambrée' }))).toBe(name)
  })
})

describe('contentOf', () => {
  it('sends what the member read on the label', () => {
    const draft = draftWith({ variant: 'Ambrée', strength: '5,5 %', origin: ' Lille  , France ' })
    expect(contentOf(draft)).toEqual({
      format: 'can33',
      beer: { name: 'Bobard Ambrée' },
      variant: 'Ambrée',
      alcoholByVolume: '5.5',
      origin: 'Lille , France',
    })
  })

  it('sends nothing for what the member left out', () => {
    expect(contentOf(draftWith({ variant: ' ' }))).toEqual({
      format: 'can33',
      beer: { name: 'Bobard' },
      ...NOTHING_READ,
    })
  })

  it('leaves the label out for a beer of the catalog', () => {
    const draft = draftWith({ knownBeer: KNOWN, variant: 'Ambrée', strength: 'fort' })
    expect(contentOf(draft)).toEqual({
      format: 'can33',
      beer: { beerId: 'canular' },
      ...NOTHING_READ,
    })
  })

  it.each([{ name: ' ' }, { format: null }, { strength: 'fort' }])(
    'waits for a right entry instead of %o',
    (wrong) => {
      expect(contentOf(draftWith(wrong))).toBeNull()
    },
  )
})

import { describe, expect, it } from 'vitest'
import {
  asKind,
  contentOf,
  EMPTY_DRAFT,
  fullNameOf,
  hasNoAlcohol,
  renamed,
  withAlcohol,
  withoutAlcohol,
  type Draft,
} from './draft'

const FREE = 'Sans alcool'
const NOTHING_READ = { variant: null, alcoholByVolume: null, origin: null }
const KNOWN = {
  id: 'canular',
  name: 'Canular Cerise',
  color: 'red',
  alcoholByVolume: 4.5,
  alcoholFree: false,
  catalogPhoto: null,
  isToFind: false,
} as const
const draftWith = (changes: Partial<Draft>): Draft => ({
  ...EMPTY_DRAFT,
  name: 'Bobard',
  format: 'can33',
  ...changes,
})

describe('fullNameOf', () => {
  it('ends with the version', () => {
    expect(fullNameOf(draftWith({ variant: ' Ambrée ' }), FREE)).toBe('Bobard Ambrée')
  })

  it('does not say twice a version that the name already holds', () => {
    expect(fullNameOf(draftWith({ name: 'Bobard Ambrée', variant: 'ambree' }), FREE)).toBe(
      'Bobard Ambrée',
    )
  })

  it.each([
    ['Bobard', 'Bobard Sans alcool'],
    ['Bobard sans alcool', 'Bobard sans alcool'],
    ['Bobard 0,0 %', 'Bobard 0,0 %'],
    ['Bobard Alkoholfrei', 'Bobard Alkoholfrei'],
    ['Bobard 0', 'Bobard 0 Sans alcool'],
  ])('says that %s has no alcohol, once', (name, whole) => {
    expect(fullNameOf(draftWith({ name, strength: '0' }), FREE)).toBe(whole)
  })

  it('leaves the version out when the whole would be too long', () => {
    const name = 'B'.repeat(75)
    expect(fullNameOf(draftWith({ name, variant: 'Ambrée' }), FREE)).toBe(name)
  })
})

describe('a beer without alcohol', () => {
  const FREE_BEER = { ...KNOWN, alcoholByVolume: 0, alcoholFree: true }

  it.each([
    [{ strength: '0,4' }, true],
    [{ strength: '5' }, false],
    [{ name: 'Bobard 0,0' }, true],
    [{ variant: 'Sans alcool' }, true],
    [{ name: 'Bobard 0,0', strength: '5' }, false],
    [{ knownBeer: FREE_BEER }, true],
    [{ name: 'Bobard 0,0', knownBeer: KNOWN }, false],
    [{}, false],
  ])('is told from %o', (changes, isFree) => {
    expect(hasNoAlcohol(draftWith(changes))).toBe(isFree)
  })

  it('gets its alcohol back, in its name and version too', () => {
    const draft = draftWith({ name: 'Bobard 0,0 % Blonde', variant: 'Sans alcool', strength: '0' })
    expect(withAlcohol(draft)).toEqual(draftWith({ name: 'Bobard Blonde' }))
  })

  it('stays so when the name of the chosen beer is corrected', () => {
    const chosen = draftWith({ name: KNOWN.name, knownBeer: FREE_BEER })
    const typed = { name: 'Canular Ceris', knownBeer: null }
    expect(renamed(chosen, typed)).toEqual(withoutAlcohol(draftWith(typed)))
    expect(renamed({ ...chosen, knownBeer: KNOWN }, typed)).toEqual(draftWith(typed))
  })

  it('leaves its place to another beer once its name is cleared', () => {
    const chosen = draftWith({ name: 'Canular Sans Alcool', knownBeer: FREE_BEER })
    expect(renamed(chosen, { name: '', knownBeer: null })).toEqual(draftWith({ name: '' }))
  })
})

describe('contentOf', () => {
  it('sends what the member read on the label', () => {
    const draft = draftWith({ variant: 'Ambrée', strength: '5,5 %', origin: ' Lille  , France ' })
    expect(contentOf(draft, FREE)).toEqual({
      format: 'can33',
      beer: { name: 'Bobard Ambrée' },
      variant: 'Ambrée',
      alcoholByVolume: '5.5',
      origin: 'Lille , France',
    })
  })

  it('sends nothing for what the member left out', () => {
    expect(contentOf(draftWith({ variant: ' ' }), FREE)).toEqual({
      format: 'can33',
      beer: { name: 'Bobard' },
      ...NOTHING_READ,
    })
  })

  it('leaves the label out for a beer of the catalog', () => {
    const draft = draftWith({ knownBeer: KNOWN, variant: 'Ambrée', strength: 'fort' })
    expect(contentOf(draft, FREE)).toEqual({
      format: 'can33',
      beer: { beerId: 'canular' },
      ...NOTHING_READ,
    })
  })

  it.each([{ name: ' ' }, { format: null }, { strength: 'fort' }])(
    'waits for a right entry instead of %o',
    (wrong) => {
      expect(contentOf(draftWith(wrong), FREE)).toBeNull()
    },
  )
})

describe('asKind', () => {
  it('keeps the format that the member chose', () => {
    const can = draftWith({ kind: 'energyDrink', format: 'can50' })
    expect(asKind(can, 'beer')).toMatchObject({ kind: 'beer', format: 'can50' })
  })
})

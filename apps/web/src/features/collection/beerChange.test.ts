import { describe, expect, it } from 'vitest'
import { changeIn, isAlreadyWritten, toggled, written, writtenOn } from './beerChange'
import { beerWith } from './testBeers'

const BEER = beerWith({ name: 'Postiche', color: 'blonde', style: null, alcoholByVolume: 5.5 })

describe('changeIn', () => {
  it.each([
    ['name', ' Postiche  Soleil ', 'Postiche Soleil'],
    ['color', 'amber', 'amber'],
    ['style', 'ipa', 'ipa'],
    ['alcoholByVolume', '6', '6'],
    ['alcoholByVolume', ' 6,50 ', '6.5'],
    ['alcoholByVolume', '6.5 %', '6.5'],
    ['alcoholByVolume', '0', '0'],
    ['alcoholByVolume', '0,0 %', '0'],
  ] as const)('sends the %s "%s" as "%s"', (field, typed, value) => {
    expect(changeIn({ field, typed })).toEqual({ field, value })
  })

  it.each([
    ['name', '!'],
    ['color', ''],
    ['style', ''],
    ['alcoholByVolume', ''],
    ['alcoholByVolume', 'fort'],
    ['alcoholByVolume', '100,1'],
    ['alcoholByVolume', '-5'],
    ['alcoholByVolume', '5,55'],
  ] as const)('refuses the %s "%s"', (field, typed) => {
    expect(changeIn({ field, typed })).toBeNull()
  })
})

describe('isAlreadyWritten', () => {
  it.each([
    ['name', 'Postiche'],
    ['color', 'blonde'],
    ['alcoholByVolume', '5.5'],
  ] as const)('sees that the %s "%s" changes nothing', (field, value) => {
    expect(isAlreadyWritten({ field, value }, BEER)).toBe(true)
  })

  it('sees a new value', () => {
    expect(isAlreadyWritten({ field: 'style', value: 'ipa' }, BEER)).toBe(false)
  })
})

describe('writtenOn', () => {
  it('reads what the beer page says today', () => {
    expect(writtenOn(BEER, 'alcoholByVolume')).toBe('5.5')
    expect(writtenOn(BEER, 'style')).toBeNull()
  })
})

describe('toggled', () => {
  const COLOR = { field: 'color', typed: 'amber' } as const

  it('starts the name from the one on the page, and the rest from nothing', () => {
    expect(toggled([], 'name', BEER)).toEqual([{ field: 'name', typed: 'Postiche' }])
    expect(toggled([], 'style', BEER)).toEqual([{ field: 'style', typed: '' }])
  })

  it('keeps the order of the page, whatever is pressed first', () => {
    expect(toggled([COLOR], 'name', BEER).map(({ field }) => field)).toEqual(['name', 'color'])
  })

  it('takes a change back without touching the others', () => {
    const drafts = toggled([COLOR], 'style', BEER)
    expect(toggled(drafts, 'style', BEER)).toEqual([COLOR])
  })
})

describe('written', () => {
  it('writes one value and leaves the others as they were', () => {
    const name = { field: 'name', typed: 'Postiche' } as const
    const drafts = written([name, { field: 'color', typed: '' }], { field: 'color', typed: 'red' })
    expect(drafts).toEqual([name, { field: 'color', typed: 'red' }])
    expect(drafts[0]).toBe(name)
  })
})

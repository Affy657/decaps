import { describe, expect, it } from 'vitest'
import { changeIn, isAlreadyWritten, writtenOn } from './beerChange'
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

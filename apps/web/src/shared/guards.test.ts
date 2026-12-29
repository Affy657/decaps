import { describe, expect, it } from 'vitest'
import { codeOf, isFlag, isNumber, isText, listOf, objectOf, oneOf, orNull } from './guards'

type Cap = { readonly name: string; readonly size: number | null; readonly isRare: boolean }

const isCap = objectOf<Cap>({ name: isText, size: orNull(isNumber), isRare: isFlag })
const CAP: Cap = { name: 'Postiche', size: null, isRare: true }

describe('the guards', () => {
  it('accepts an object that has every field, and more', () => {
    expect(isCap(CAP)).toBe(true)
    expect(isCap({ ...CAP, size: 26, color: 'red' })).toBe(true)
  })

  it.each([
    ['nothing', null],
    ['a text', 'Postiche'],
    ['a missing field', { name: 'Postiche', size: 26 }],
    ['a field of another kind', { ...CAP, size: '26' }],
  ])('refuses %s', (_, value) => {
    expect(isCap(value)).toBe(false)
  })

  it('checks every item of a list', () => {
    expect(listOf(isCap)([CAP, CAP])).toBe(true)
    expect(listOf(isCap)([CAP, null])).toBe(false)
    expect(listOf(isCap)({ 0: CAP })).toBe(false)
  })

  it('only accepts a value of a known list', () => {
    expect(['red', 'blue', null].map(oneOf(['red', 'dark']))).toEqual([true, false, false])
  })

  it('only accepts a code that it knows', () => {
    const isTone = codeOf({ red: true, dark: true })
    expect(['red', 'blue', 'toString', null].map(isTone)).toEqual([true, false, false, false])
  })
})

import { describe, expect, it } from 'vitest'
import { initialOf } from './player'

describe('initialOf', () => {
  it('takes the first letter in upper case', () => {
    expect(initialOf('lucas')).toBe('L')
  })

  it('keeps an accented letter whole', () => {
    expect(initialOf('élodie')).toBe('É')
  })

  it('falls back on a question mark for an empty name', () => {
    expect(initialOf('  ')).toBe('?')
  })
})

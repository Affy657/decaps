import { describe, expect, it } from 'vitest'
import { isBeerName } from './beer'

describe('isBeerName', () => {
  it.each(['Canular Cerise', '3 Bobards', ' Ö! ', 'a'.repeat(80)])('accepts "%s"', (name) => {
    expect(isBeerName(name)).toBe(true)
  })

  it.each(['', '   ', ' a ', '!?', 'a'.repeat(81)])('refuses "%s"', (name) => {
    expect(isBeerName(name)).toBe(false)
  })

  it('counts the spaces between two words once', () => {
    expect(isBeerName(`${'a'.repeat(39)}   ${'b'.repeat(40)}`)).toBe(true)
  })
})

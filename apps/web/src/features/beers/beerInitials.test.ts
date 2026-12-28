import { describe, expect, it } from 'vitest'
import { beerInitials } from './beerInitials'

describe('beerInitials', () => {
  it.each([
    ['Fausse Piste Pin', 'FP'],
    ['Passe-Passe IPA', 'PP'],
    ['Sornette', 'S'],
    ['écume noire', 'ÉN'],
    ['3 Bobards', '3B'],
  ])('takes the first letters of %j', (name, initials) => {
    expect(beerInitials(name)).toBe(initials)
  })

  it.each([
    ['La Factice Sans Alcool', 'FS'],
    ['Poudre aux Yeux', 'PY'],
    ['Trompe-l’Œil', 'TŒ'],
    ["L'Imaginaire", 'I'],
    ['The Hoax', 'H'],
  ])('leaves out the small words of %j', (name, initials) => {
    expect(beerInitials(name)).toBe(initials)
  })

  it('keeps the small words of a name that has nothing else', () => {
    expect(beerInitials('La Des')).toBe('LD')
  })

  it('finds nothing in a name without any letter', () => {
    expect(beerInitials('🍺')).toBe('')
  })
})

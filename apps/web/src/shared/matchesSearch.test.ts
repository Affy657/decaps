import { describe, expect, it } from 'vitest'
import { holdsWords, matchesSearch } from './matchesSearch'

describe('matchesSearch', () => {
  it.each([
    ['facti blon', 'La Factice Blonde', true],
    ['ambree', 'Bobard Ambrée', true],
    ['factice brune', 'La Factice Blonde', false],
  ])('looks for "%s" in "%s"', (search, name, isFound) => {
    expect(matchesSearch(search)(name)).toBe(isFound)
  })
})

describe('holdsWords', () => {
  it.each([
    ['Bobard Ambrée', 'ambree', true],
    ['Triple Bobard, bio', 'bio', true],
    ['Bobard Rosée', 'Rose', false],
    ['Bobard', '', true],
    ['Bobard', 'Sans alcool', false],
  ])('tells whether "%s" holds the whole words "%s"', (text, words, isHeld) => {
    expect(holdsWords(text, words)).toBe(isHeld)
  })
})

import { describe, expect, it } from 'vitest'
import { suggestAmong } from './suggestAmong'

const BEERS = ['Postiche Soleil', 'Sornette Ambrée', 'Songe Creux', 'Pipeau', 'Sornette'].map(
  (name) => ({ name }),
)

const suggested = (typed: string) =>
  suggestAmong(BEERS, ({ name }) => name, typed).map(({ name }) => name)

describe('suggestAmong', () => {
  it('puts the names that start with the typed text before those that hold it further', () => {
    expect(suggested('so')).toEqual([
      'Sornette Ambrée',
      'Songe Creux',
      'Sornette',
      'Postiche Soleil',
    ])
  })

  it.each([
    ['AMBREE', ['Sornette Ambrée']],
    ['amb sor', ['Sornette Ambrée']],
    ['postiche s', ['Postiche Soleil']],
  ])('finds the start of each word of "%s", without its accents', (typed, names) => {
    expect(suggested(typed)).toEqual(names)
  })

  it.each(['', '   ', '?', 'rnette', 'sornette blonde'])('suggests nothing for "%s"', (typed) => {
    expect(suggested(typed)).toEqual([])
  })
})

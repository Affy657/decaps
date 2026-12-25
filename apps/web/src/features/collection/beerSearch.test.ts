import { describe, expect, it } from 'vitest'
import { searchBeers } from './beerSearch'
import { beerWith } from './testBeers'

const BEERS = ['Chimère Rouge', 'Brasserie Imaginaire Triple', 'L’Étourdie IPA'].map((name) =>
  beerWith({ id: name, name }),
)

describe('searchBeers', () => {
  it.each([
    ['', ['Chimère Rouge', 'Brasserie Imaginaire Triple', 'L’Étourdie IPA']],
    ['  ', ['Chimère Rouge', 'Brasserie Imaginaire Triple', 'L’Étourdie IPA']],
    ['rouge', ['Chimère Rouge']],
    ['chimere', ['Chimère Rouge']],
    ['CHIMÈ', ['Chimère Rouge']],
    ['triple brasserie', ['Brasserie Imaginaire Triple']],
    ["l'etourdie", ['L’Étourdie IPA']],
    ['triple rouge', []],
  ])('finds the beers whose name holds each word of "%s"', (search, names) => {
    expect(searchBeers(BEERS, search).map(({ name }) => name)).toEqual(names)
  })
})

import { describe, expect, it } from 'vitest'
import { searchBeers } from './beerSearch'
import { beerWith } from './testBeers'

const beersNamed = (...names: readonly string[]) =>
  names.map((name) => beerWith({ id: name, name }))

const BEERS = beersNamed('Chimère Rouge', 'Brasserie Imaginaire Triple', 'L’Étourdie IPA')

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

  it.each([
    ['coeur', 'Cœur de Blé'],
    ['CŒUR', 'Coeur de Blé'],
    ['laerke', 'Lærke'],
    ['gron', 'Grøn'],
    ['weissbier', 'Weißbier'],
    ['zlota', 'Złota'],
  ])('finds "%s" in "%s"', (search, name) => {
    expect(searchBeers(beersNamed(name), search)).toHaveLength(1)
  })
})

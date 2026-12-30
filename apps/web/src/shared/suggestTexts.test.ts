import { describe, expect, it } from 'vitest'
import { markedParts, suggestTexts } from './suggestTexts'

const MONTS = [
  '3 Monts IPA',
  '3 Monts Blonde',
  '3 Monts Héritage Blonde',
  '3 Monts Héritage Triple',
]
const BEERS = [
  ...MONTS,
  'La Factice Ambrée',
  'La Factice Blonde',
  'La Chouffe',
  'Sornette',
  'Sornette Ambrée',
  'Postiche Soleil',
]

const textsFor = (typed: string, names: readonly string[] = BEERS) =>
  suggestTexts(names, typed).map(({ text }) => text)

describe('suggestTexts', () => {
  it('gives what several names start with before each whole name', () => {
    expect(suggestTexts(MONTS, '3')).toEqual([
      { text: '3 Monts', count: 4 },
      { text: '3 Monts Héritage', count: 2 },
      { text: '3 Monts IPA', count: 1 },
      { text: '3 Monts Blonde', count: 2 },
      { text: '3 Monts Héritage Blonde', count: 1 },
    ])
  })

  it('goes on with the rest once the start is written', () => {
    expect(textsFor('3 monts')).toEqual([
      '3 Monts Héritage',
      '3 Monts IPA',
      '3 Monts Blonde',
      '3 Monts Héritage Blonde',
      '3 Monts Héritage Triple',
    ])
  })

  it('does not stop at a linking word', () => {
    expect(textsFor('l')).toEqual([
      'La Factice',
      'La Factice Ambrée',
      'La Factice Blonde',
      'La Chouffe',
    ])
    expect(textsFor('bra', ['Brasserie du Bobard', 'Brasserie du Songe'])).toEqual([
      'Brasserie',
      'Brasserie du Bobard',
      'Brasserie du Songe',
    ])
  })

  it('gives a word that several names share, wherever it is', () => {
    expect(suggestTexts(BEERS, 'ambr')[0]).toEqual({ text: 'Ambrée', count: 2 })
  })

  it('gives the names that hold the text further after those that start with it', () => {
    expect(textsFor('so')).toEqual(['Sornette', 'Sornette Ambrée', 'Postiche Soleil'])
  })

  it.each(['HERITAGE TRI', 'tri heritage'])('reads "%s" without accents nor order', (typed) => {
    expect(textsFor(typed)).toEqual(['3 Monts Héritage Triple'])
  })

  it.each(['', '  ', '?', 'ornette', 'La Chouffe', 'la chouffe '])(
    'has nothing to add to "%s"',
    (typed) => {
      expect(textsFor(typed)).toEqual([])
    },
  )

  it('gives a name that two items share only once', () => {
    expect(suggestTexts(['Pipeau', 'Pipeau'], 'pi')).toEqual([{ text: 'Pipeau', count: 2 }])
  })

  it('counts what the search finds, even inside a word', () => {
    expect(suggestTexts(['Toc', 'Toc Pils', 'Estocade'], 'to')[0]).toEqual({
      text: 'Toc',
      count: 3,
    })
  })

  it('stops at five texts', () => {
    const names = Array.from({ length: 9 }, (_, place) => `Pipeau ${place}`)
    expect(textsFor('pip', names)).toHaveLength(5)
  })
})

describe('markedParts', () => {
  it.each([
    [
      'La Factice Ambrée',
      'amb',
      [
        ['La Factice ', false],
        ['Amb', true],
        ['rée', false],
      ],
    ],
    [
      '3 Monts',
      '3 m',
      [
        ['3', true],
        [' ', false],
        ['M', true],
        ['onts', false],
      ],
    ],
    ['Pipeau', 'pipeau', [['Pipeau', true]]],
  ])('marks in "%s" what "%s" wrote', (text, typed, parts) => {
    expect(markedParts(text, typed).map(({ part, isTyped }) => [part, isTyped])).toEqual(parts)
  })
})

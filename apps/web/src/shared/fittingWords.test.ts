import { describe, expect, it } from 'vitest'
import { fittingInCap, fittingOnOneLine, fittingWords } from './fittingWords'

describe('fittingWords', () => {
  it.each([
    ['La Factice Blonde', '7'],
    ['Extraordinaire Ambrée', '14'],
    ['Brune-Magnifique', '10'],
    ['28\u00a0séries', '9'],
    ['1\u202f083', '5'],
    ['', '1'],
  ])('measures the longest word of %j', (title, longest) => {
    expect(fittingWords(title)).toMatchObject({ '--longest-word': longest })
  })

  it.each([
    ['La Factice Blonde', '17'],
    ['', '1'],
  ])('measures the length of %j', (title, length) => {
    expect(fittingWords(title)).toMatchObject({ '--title-length': length })
  })
})

describe('fittingOnOneLine', () => {
  it('measures a title and its detail apart', () => {
    expect(fittingOnOneLine('19 bières', '27 formats')).toMatchObject({
      '--title-length': '9',
      '--detail-length': '10',
    })
  })
})

describe('fittingInCap', () => {
  it.each(['8', '12345e'])('shares the width of the cap between the characters of %j', (words) => {
    expect(fittingInCap(words)['--fitting-size']).toContain(`${words.length} * var(--title-letter)`)
  })
})

import { describe, expect, it } from 'vitest'
import { fittingWords } from './fittingWords'

describe('fittingWords', () => {
  it.each([
    ['La Factice Blonde', '7'],
    ['Extraordinaire Ambrée', '14'],
    ['Brune-Magnifique', '10'],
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

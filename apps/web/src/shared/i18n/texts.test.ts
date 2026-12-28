import { describe, expect, it } from 'vitest'
import { en } from './en'
import { fr } from './fr'
import { keepLanguageChoice, LANGUAGES } from './languages'
import { news, type Changes } from './news'
import { loadPageTexts } from './pageTexts'
import { en as englishPages } from './pages/en'
import { fr as frenchPages } from './pages/fr'
import { loadTexts } from './texts'

const FORBIDDEN_TYPOGRAPHY = /[\u2013\u2014\u00b7\u2190-\u21ff]/

const SAMPLE = Object.assign(new Date(0), {
  valueOf: () => 1.5,
  [Symbol.iterator]: () => ['Lucas', 'Zoé'].values(),
})

function sentencesOf(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return [String(value(SAMPLE, SAMPLE))]
  return Object.values(value as object).flatMap(sentencesOf)
}

const wordingsOf = ({ added, changed, fixed }: Changes) => [...added, ...changed, ...fixed]

describe('loadTexts', () => {
  it('loads the texts of the chosen language', async () => {
    expect(await loadTexts('fr')).toBe(fr)
    expect(await loadTexts('en')).toBe(en)
  })
})

describe('loadPageTexts', () => {
  it('loads the texts of the chosen language', async () => {
    keepLanguageChoice('fr')
    expect(await loadPageTexts()).toBe(frenchPages)
    keepLanguageChoice('en')
    expect(await loadPageTexts()).toBe(englishPages)
  })
})

describe.each(LANGUAGES)('texts in %s', (language) => {
  it('leaves no text empty and follows the typography rules', async () => {
    keepLanguageChoice(language)
    const sentences = sentencesOf([await loadTexts(language), await loadPageTexts()])
    expect(sentences.filter((sentence) => sentence.trim() === '')).toEqual([])
    expect(sentences.filter((sentence) => FORBIDDEN_TYPOGRAPHY.test(sentence))).toEqual([])
  })

  it('gives each kind of format a name of its own', async () => {
    const names = Object.values((await loadTexts(language)).beer.formatKinds)
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('news', () => {
  it('starts with the latest version, never ahead of the app', () => {
    const newestFirst = new Intl.Collator('en', { numeric: true })
    const versions = [import.meta.env.VITE_APP_VERSION, ...news.versions.map((one) => one.version)]
    expect(versions).toEqual(
      versions.toSorted((first, second) => newestFirst.compare(second, first)),
    )
  })

  it('leaves no version silent', () => {
    expect(news.versions.filter((version) => wordingsOf(version).length === 0)).toEqual([])
  })

  it('leaves no text empty and follows the typography rules', () => {
    const sentences = [news.pending, ...news.versions].flatMap(wordingsOf).flatMap(sentencesOf)
    expect(sentences.filter((sentence) => sentence.trim() === '')).toEqual([])
    expect(sentences.filter((sentence) => FORBIDDEN_TYPOGRAPHY.test(sentence))).toEqual([])
  })
})

describe('numbers', () => {
  it('writes them the French way', () => {
    expect(fr.beer.alcohol(6.6)).toBe('6,6\u00a0%')
    expect(fr.beer.volume(37.5)).toBe('37,5 cl')
    expect(fr.beer.ratingValue(3.5)).toBe('3,5 sur 5')
  })

  it('writes them the English way', () => {
    expect(en.beer.alcohol(6.6)).toBe('6.6%')
    expect(en.beer.volume(37.5)).toBe('37.5 cl')
    expect(en.beer.ratingValue(3.5)).toBe('3.5 out of 5')
  })
})

describe('plurals', () => {
  it('counts nothing as one in French', () => {
    expect([0, 1, 2].map(fr.collection.beers)).toEqual(['0 bière', '1 bière', '2 bières'])
  })

  it('counts nothing as many in English', () => {
    expect([0, 1, 2].map(en.collection.beers)).toEqual(['0 beers', '1 beer', '2 beers'])
  })
})

describe('the alcohol units', () => {
  it('follow the French plural, which starts at two', () => {
    expect([0, 1, 1.3, 2, 3.6].map(fr.beer.alcoholUnits)).toEqual([
      '0 unité d’alcool',
      '1 unité d’alcool',
      '1,3 unité d’alcool',
      '2 unités d’alcool',
      '3,6 unités d’alcool',
    ])
  })

  it('follow the English plural, where only one is singular', () => {
    expect([0, 1, 1.3].map(en.beer.alcoholUnits)).toEqual([
      '0 units of alcohol',
      '1 unit of alcohol',
      '1.3 units of alcohol',
    ])
  })
})

describe('the rank of a beer', () => {
  it('is an ordinal in French', () => {
    expect([1, 2, 47].map(fr.beer.rank)).toEqual(['1re', '2e', '47e'])
  })

  it('is an ordinal in English', () => {
    expect([1, 2, 3, 11, 47].map(en.beer.rank)).toEqual(['1st', '2nd', '3rd', '11th', '47th'])
  })
})

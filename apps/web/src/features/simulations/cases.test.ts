import { describe, expect, it } from 'vitest'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { SAMPLE_PROFILE } from '@/shared/test/answers'
import { CASES, casesOf, placeOf, PLACES } from './cases'

const { simulations } = await loadPageTexts()

describe('the simulated cases', () => {
  it.each(PLACES)('names every case of %s, and nothing else', (place) => {
    const names = new Set(Object.keys(simulations.cases[place]))
    expect(names).toEqual(new Set(Object.keys(CASES[place])))
  })

  it.each(PLACES)('gives each case of %s a name of its own', (place) => {
    const names = Object.values(simulations.cases[place])
    expect(new Set(names).size).toBe(names.length)
  })

  it.each(PLACES)('opens a page of the app for each case of %s', (place) => {
    const paths = casesOf(place).map(([, simulate]) => simulate(SAMPLE_PROFILE).path)
    expect(paths.filter((path) => !path.startsWith('/'))).toEqual([])
  })

  it('starts with the cases of the collection on the guide of the styles', () => {
    expect(placeOf('/app/styles/ipa')).toBe('collection')
  })

  it('starts with the cases of the screen on show', () => {
    const places = [
      '/app/scan',
      '/app/collection/postiche',
      '/app/members/Lucas',
      '/app/tools',
      '/app/settings',
      '/app/wishes',
      '/app/series/la-factice',
    ]
    expect(places.map(placeOf)).toEqual([
      'scan',
      'collection',
      'friends',
      'tools',
      'account',
      'collection',
      'collection',
    ])
  })
})

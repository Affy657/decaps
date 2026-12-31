import { describe, expect, it } from 'vitest'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { SAMPLE_PROFILE } from '@/shared/test/answers'
import { CASES, casesOf, PLACES } from './cases'
import { choicesOn } from './choices'

const { simulations } = await loadPageTexts()

const placesOn = (path: string) => choicesOn(path, SAMPLE_PROFILE).map(({ place }) => place)

const namesOn = (path: string) =>
  choicesOn(path, SAMPLE_PROFILE).flatMap(({ cases }) => cases.map(([name]) => name))

describe('the simulated cases', () => {
  it.each(PLACES)('names every case of %s, and nothing else', (place) => {
    const names = new Set(Object.keys(simulations.cases[place]))
    expect(names).toEqual(new Set(Object.keys(CASES[place])))
  })

  it.each(PLACES)('gives each case of %s a name of its own', (place) => {
    const names = Object.values(simulations.cases[place])
    expect(new Set(names).size).toBe(names.length)
  })

  it('never names a subject like a case', () => {
    const names = new Set<string>(
      PLACES.flatMap((place) => Object.values(simulations.cases[place])),
    )
    expect(PLACES.filter((place) => names.has(simulations.places[place]))).toEqual([])
  })

  it.each(PLACES)('opens a page of the app for each case of %s', (place) => {
    const paths = casesOf(place).map(([, simulate]) => simulate(SAMPLE_PROFILE).path)
    expect(paths.filter((path) => !path.startsWith('/'))).toEqual([])
  })

  it.each([
    [
      '/app/collection',
      'empty',
      'huge',
      'risingBeers',
      'loading',
      'failure',
      'fromMemory',
      'overflowing',
      'approvals',
      'levelGained',
      'longAbsence',
      'friendsOnly',
      'longestNames',
      'welcomeTour',
      'installationOnIphone',
      'installationOnAndroid',
      'passkeyOffer',
      'passkeyOfferFailed',
    ],
    ['/app/wishes', 'wishes', 'noWish', 'manyWishes', 'wishesFromMemory', 'wishesFailure'],
    [
      '/app/collection/postiche/change',
      'suggestChange',
      'betterPhotoRefused',
      'tooManyCorrections',
      'correctionsBlocked',
    ],
    [
      '/app/series',
      'series',
      'noSeries',
      'manySeries',
      'seriesOfCategory',
      'formatsToComplete',
      'manyFormatsToComplete',
      'noSuchSeries',
      'seriesFromMemory',
      'seriesFailure',
    ],
    [
      '/app/series/la-factice',
      'seriesToFill',
      'seriesNotStarted',
      'seriesOfMysteries',
      'seriesFull',
      'seriesRemoved',
    ],
    [
      '/app/breweries',
      'breweries',
      'noBreweryFound',
      'noSuchBrewery',
      'noBrewery',
      'manyBreweries',
      'breweriesFromMemory',
      'breweriesFailure',
    ],
    ['/app/map', 'map', 'mapToFind', 'emptyMap', 'crowdedMap', 'mapFromMemory', 'mapFailure'],
    [
      '/app/friends',
      'alone',
      'podium',
      'byStatistic',
      'risingRank',
      'firstInTheWorld',
      'outOfTheWorld',
      'emptyWorld',
      'worldFailure',
      'crowd',
      'fromMemory',
    ],
    [
      '/app/friends/followers',
      'alone',
      'podium',
      'byStatistic',
      'risingRank',
      'firstInTheWorld',
      'outOfTheWorld',
      'emptyWorld',
      'worldFailure',
      'crowd',
      'fromMemory',
    ],
    ['/app/members/Lucas/collection', 'collectionFromMemory', 'uncheckedBeers'],
    ['/app/members/Lucas/series', 'memberManySeries', 'memberNoSeries'],
    ['/app/members/Lucas/extras', 'memberManyExtras', 'memberNoExtra'],
    [
      '/app/notifications',
      'everyKind',
      'hundred',
      'unchecked',
      'empty',
      'loading',
      'failure',
      'fromMemory',
    ],
    [
      '/app/settings/devices',
      'noPasskey',
      'tenPasskeys',
      'passkeyAlreadyHere',
      'stuckPasskeys',
      'tenDevices',
      'onlyDevice',
      'stuckDevice',
    ],
    [
      '/app/tools/unit-price',
      'comparedPrices',
      'priceWithoutCollection',
      'priceWithHugeCollection',
    ],
    ['/app/admin/usage', 'usage', 'firstWeek'],
  ])('shows on %s its own cases, and nothing else', (path, ...names) => {
    expect(namesOn(path)).toEqual(names)
  })

  it.each(PLACES.filter((place) => place !== 'app'))(
    'gives a page of its own to each case of %s',
    (place) => {
      const lost = casesOf(place).filter(([, simulate]) =>
        placesOn(simulate(SAMPLE_PROFILE).path).includes('app'),
      )
      expect(lost.map(([name]) => name)).toEqual([])
    },
  )

  it('shows on the page of a beer neither the collection nor the wishes', () => {
    const names = namesOn('/app/collection/postiche')
    expect(names).toEqual(
      expect.arrayContaining([
        'cheers',
        'formatsToFind',
        'photoMissing',
        'photoToRetake',
        'beerRemoved',
      ]),
    )
    expect(names).not.toContain('huge')
    expect(names).not.toContain('manyWishes')
  })

  it('sorts the cases of the scan by what the scan finds', () => {
    expect(placesOn('/app/scan')).toEqual(['scan', 'unknownCode', 'can', 'scanTrouble'])
  })

  it('gives a page that is hard to open to the one that leads there', () => {
    expect(placesOn('/app/settings')).toEqual(['strikes', 'account'])
    expect(namesOn('/app/settings')).toEqual(expect.arrayContaining(['suspended', 'hugeData']))
    expect(namesOn('/app/tools')).toEqual(Object.keys(CASES.tools))
    expect(namesOn('/app/admin/reviews')).toEqual(
      expect.arrayContaining(['everythingToCheck', 'severalChanges', 'blockedMember']),
    )
    expect(namesOn('/app/admin/beers')).toEqual(
      expect.arrayContaining(['misreadCode', 'mergeRefused', 'codeToMove', 'beerToCreate']),
    )
  })

  it.each(['/', '/Lucas', '/beers/postiche', '/app/sign-in/code', '/app/new-profile'])(
    'shows on %s the cases of someone who arrives',
    (path) => {
      expect(namesOn(path)).toEqual(Object.keys(CASES.arrival))
    },
  )

  it.each(['/app/news', '/app/breweries/la-factice', '/app/nowhere/at-all', '/privacy'])(
    'shows on %s, which has no case, those of the whole app',
    (path) => {
      expect(namesOn(path)).toEqual(Object.keys(CASES.app))
    },
  )
})

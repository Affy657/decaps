import { matchPath, parsePath } from 'react-router'
import type { Profile } from '@/shared/api/client'
import { beerChangePath, beerLinkPath, beerPath, PATHS, seriesPath } from '@/shared/paths'
import { casesOf, PLACES, type Place } from './cases'
import type { SimulatedCase } from './simulatedCase'

type Page = {
  readonly name: string
  readonly paths: readonly string[]
  readonly openedFrom?: string
}

export type Choice = {
  readonly place: Place
  readonly cases: readonly (readonly [string, SimulatedCase])[]
}

const ARRIVAL = 'arrival'
const WHOLE_APP = 'app'

const under = (path: string) => `${path}/*`

const WHOLE_APP_PAGE: Page = {
  name: WHOLE_APP,
  paths: [PATHS.privacy, PATHS.legalNotice, under(PATHS.app)],
}

const PAGES: readonly Page[] = [
  {
    name: ARRIVAL,
    paths: [PATHS.home, under(PATHS.signIn), PATHS.newProfile, beerLinkPath(':beer')],
  },
  { name: 'scan', paths: [PATHS.scan] },
  { name: 'beerChange', paths: [beerChangePath(':beer')] },
  { name: 'beer', paths: [under(beerPath(':beer'))] },
  { name: 'collection', paths: [PATHS.collection] },
  { name: 'wishes', paths: [PATHS.wishes] },
  { name: 'oneSeries', paths: [seriesPath(':series')] },
  { name: 'series', paths: [PATHS.series] },
  { name: 'breweries', paths: [PATHS.breweries] },
  { name: 'map', paths: [PATHS.map] },
  { name: 'activity', paths: [PATHS.activity] },
  { name: 'friends', paths: [under(PATHS.friends)] },
  { name: 'memberCollection', paths: [`${PATHS.members}/:username/collection`] },
  { name: 'memberSeries', paths: [`${PATHS.members}/:username/series`] },
  { name: 'memberExtras', paths: [`${PATHS.members}/:username/extras`] },
  { name: 'member', paths: [under(PATHS.members)] },
  { name: 'notifications', paths: [PATHS.notifications] },
  { name: 'extras', paths: [PATHS.extras] },
  { name: 'sentBeers', paths: [PATHS.sentBeers] },
  { name: 'profile', paths: [under(PATHS.profile)] },
  { name: 'devices', paths: [PATHS.devices], openedFrom: 'settings' },
  { name: 'blockedMembers', paths: [PATHS.blockedMembers], openedFrom: 'settings' },
  {
    name: 'notificationSettings',
    paths: [PATHS.notificationSettings],
    openedFrom: 'settings',
  },
  { name: 'myData', paths: [PATHS.myData], openedFrom: 'settings' },
  { name: 'settings', paths: [PATHS.settings] },
  { name: 'unitPrice', paths: [PATHS.unitPrice], openedFrom: 'tools' },
  { name: 'bloodAlcohol', paths: [PATHS.bloodAlcohol], openedFrom: 'tools' },
  { name: 'tools', paths: [PATHS.alcoholFacts] },
  { name: 'usage', paths: [PATHS.usage] },
  { name: 'secondCheck', paths: [PATHS.secondCheck] },
  { name: 'assistant', paths: [under(PATHS.assistant)] },
  { name: 'catalog', paths: [PATHS.catalog] },
  { name: 'entry', paths: [`${PATHS.catalog}/:beer`], openedFrom: 'catalog' },
  { name: 'code', paths: [under(PATHS.knownCodes)], openedFrom: 'catalog' },
  { name: 'merge', paths: [PATHS.merge], openedFrom: 'catalog' },
  { name: 'memberAdditions', paths: [under(PATHS.memberAdditions)], openedFrom: 'reviews' },
  { name: 'reviews', paths: ['/app/admin/*'] },
  WHOLE_APP_PAGE,
  { name: ARRIVAL, paths: ['/:username'] },
]

const PAGE_OF_PLACE: Partial<Record<Place, string>> = { strikes: 'settings', app: WHOLE_APP }

const pageAt = (address: string): Page => {
  const { pathname = PATHS.home } = parsePath(address)
  return (
    PAGES.find(({ paths }) => paths.some((path) => matchPath(path, pathname) !== null)) ??
    WHOLE_APP_PAGE
  )
}

const pagesShowing = (place: Place, address: string) => {
  const { name, openedFrom } = pageAt(address)
  return [PAGE_OF_PLACE[place] ?? name, openedFrom]
}

export function choicesOn(pathname: string, profile: Profile): readonly Choice[] {
  const page = pageAt(pathname).name
  return PLACES.map((place) => ({
    place,
    cases: casesOf(place).filter(([, simulate]) =>
      pagesShowing(place, simulate(profile).path).includes(page),
    ),
  })).filter(({ cases }) => cases.length > 0)
}

export const EVERY_CHOICE: readonly Choice[] = PLACES.map((place) => ({
  place,
  cases: casesOf(place),
}))

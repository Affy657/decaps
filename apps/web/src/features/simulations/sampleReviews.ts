import { photoOf } from '@/features/beers/beerPhotos'
import type {
  ReviewedBeer,
  BreweryEntry,
  CatalogEntry,
  MemberAdditions,
  Reviews,
  ScannedBeer,
  Strike,
  WholeEntry,
} from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'
import { GULL, LONG_NAMED_CAN } from './sampleExtras'
import { CATALOG_BEER, LONG_NAME, LONG_USERNAME } from './sampleBeers'
import { LOGOS } from './sampleBreweries'

export const CODE = '02000000000909'
const SIMILAR_CODE = '02000017000909'
export const PHOTO = photoOf({ name: 'Canular Cerise', format: 'bottle33' }) ?? ''
const CAN_PHOTO = photoOf(GULL) ?? ''
const HUGO = { username: 'Hugo', badgeColor: 'blonde', photo: null } as const

const BEER: ScannedBeer = {
  id: 'canular-cerise',
  name: 'Canular Cerise',
  brand: null,
  variant: null,
  style: null,
  color: 'red',
  alcoholByVolume: null,
  format: 'bottle33',
  volumeCentiliters: 33,
  catalogPhoto: null,
}

const KNOWN_BEER: ReviewedBeer = {
  id: 'canular',
  name: 'Canular',
  color: 'red',
  alcoholByVolume: 5.5,
  alcoholFree: false,
  catalogPhoto: null,
}
const LONG_BEER: ReviewedBeer = { ...KNOWN_BEER, id: 'long-name', name: LONG_NAME }

export const NEW_BEER = 'simulated-addition'
export const NEW_CAN = 'simulated-can'
export const SEVERAL_CHANGES = 'simulated-changes'

export const NOTHING_TO_CHECK: Reviews = {
  additions: [],
  extras: [],
  claims: [],
  changeRequests: [],
  reports: [],
  feedback: [],
  suspendedMembers: [],
}

export const REVIEWS: Reviews = {
  additions: [
    {
      id: NEW_BEER,
      kind: 'newBeer',
      gtin: CODE,
      beer: BEER,
      typedName: null,
      origin: 'Brasserie du Canular, Lille',
      member: 'Lucas',
      addedAt: daysFromNow(0),
      photo: PHOTO,
      backPhoto: PHOTO,
      lookAlikes: [KNOWN_BEER, LONG_BEER],
      similarCode: { gtin: SIMILAR_CODE, beer: KNOWN_BEER },
    },
    {
      id: 'simulated-code',
      kind: 'newCode',
      gtin: CODE,
      beer: { ...BEER, name: LONG_NAME },
      typedName: null,
      origin: null,
      member: null,
      addedAt: daysFromNow(-1),
      photo: PHOTO,
      backPhoto: null,
      lookAlikes: [],
      similarCode: { gtin: SIMILAR_CODE, beer: LONG_BEER },
    },
    {
      id: 'simulated-photo',
      kind: 'photo',
      gtin: CODE,
      beer: { ...BEER, name: LONG_NAME },
      typedName: KNOWN_BEER.name,
      origin: null,
      member: LONG_USERNAME,
      addedAt: daysFromNow(-2),
      photo: PHOTO,
      backPhoto: null,
      lookAlikes: [],
      similarCode: null,
    },
  ],
  extras: [
    {
      id: NEW_CAN,
      gtin: CODE,
      extra: GULL,
      typedName: null,
      member: 'Lucas',
      addedAt: daysFromNow(0),
      photo: CAN_PHOTO,
    },
    {
      id: 'simulated-long-can',
      gtin: CODE,
      extra: LONG_NAMED_CAN,
      typedName: LONG_NAME,
      member: LONG_USERNAME,
      addedAt: daysFromNow(-1),
      photo: CAN_PHOTO,
    },
  ],
  claims: [
    {
      id: 'simulated-claim',
      gtin: CODE,
      disputed: {
        id: BEER.id,
        name: BEER.name,
        color: 'red',
        alcoholByVolume: null,
        alcoholFree: false,
        catalogPhoto: null,
      },
      right: {
        id: 'songe-creux',
        name: 'Songe Creux',
        color: 'black',
        alcoholByVolume: null,
        alcoholFree: false,
        catalogPhoto: null,
      },
      name: null,
      member: LONG_USERNAME,
      claimedAt: daysFromNow(-1),
    },
  ],
  changeRequests: [
    {
      id: 'simulated-change',
      beer: BEER,
      corrections: [{ field: 'color', value: 'amber' }],
      member: 'Lucas',
      requestedAt: daysFromNow(-2),
    },
    {
      id: SEVERAL_CHANGES,
      beer: BEER,
      corrections: [
        { field: 'name', value: LONG_NAME },
        { field: 'style', value: 'fruit' },
        { field: 'alcoholByVolume', value: '5.5' },
      ],
      member: LONG_USERNAME,
      requestedAt: daysFromNow(-3),
    },
  ],
  reports: [
    {
      ...HUGO,
      id: 'simulated-report',
      subject: 'description',
      reportedPhoto: null,
      content: 'Une description à revoir',
      isShown: true,
      reportedAt: daysFromNow(0),
    },
  ],
  feedback: [
    {
      id: 'simulated-feedback',
      kind: 'idea',
      text: 'Trier la collection par marque.',
      username: 'Lucas',
      badgeColor: 'green',
      photo: null,
      sentAt: daysFromNow(0),
    },
  ],
  suspendedMembers: [{ ...HUGO, deletionAt: daysFromNow(30) }],
}

const strikeOf = (id: string, reason: Strike['reason'], days: number): Strike => ({
  id,
  reason,
  beerName: reason === 'fakeBeer' ? BEER.name : null,
  givenAt: daysFromNow(-days),
  expiresAt: daysFromNow(180 - days),
})

export const SUSPENDED_MEMBER: MemberAdditions = {
  ...HUGO,
  memberSince: daysFromNow(-90),
  blockedAt: null,
  blockedUntil: null,
  deletionAt: daysFromNow(30),
  strikes: [
    strikeOf('strike-3', 'offensiveContent', 0),
    strikeOf('strike-2', 'offTopicPhoto', 20),
    strikeOf('strike-1', 'fakeBeer', 40),
  ],
  nextStrike: 'accountSuspended',
  addedCount: 12,
  rejectedCount: 5,
  latest: [
    {
      id: 'simulated-addition',
      beerId: BEER.id,
      beerName: BEER.name,
      status: 'rejected',
      addedAt: daysFromNow(-1),
      photo: null,
    },
  ],
}

export const BLOCKED_MEMBER: MemberAdditions = {
  ...SUSPENDED_MEMBER,
  deletionAt: null,
  blockedUntil: daysFromNow(30),
  strikes: SUSPENDED_MEMBER.strikes.slice(1),
}

export const WARNED_MEMBER: MemberAdditions = {
  ...BLOCKED_MEMBER,
  username: LONG_USERNAME,
  blockedUntil: null,
  strikes: BLOCKED_MEMBER.strikes.slice(1),
  nextStrike: 'additionsBlocked',
}

export const ENTRY: WholeEntry = {
  id: CATALOG_BEER.id,
  name: CATALOG_BEER.name,
  brand: CATALOG_BEER.brand,
  variant: CATALOG_BEER.variant,
  style: CATALOG_BEER.style,
  color: CATALOG_BEER.color,
  alcoholByVolume: CATALOG_BEER.alcoholByVolume,
  catalogPhoto: null,
  catalogPhotos: [],
  memberCount: 48,
  toCheck: false,
  codes: [{ gtin: CODE, isPack: false, format: 'bottle33', volumeCentiliters: 33 }],
  info: null,
}

export const OTHER_ENTRY: CatalogEntry = {
  id: 'songe-creux',
  name: 'Songe Creux',
  color: 'black',
  alcoholByVolume: 7.5,
  alcoholFree: false,
  catalogPhoto: null,
  memberCount: 2,
  codeCount: 1,
  toCheck: false,
}

export const ALCOHOL_FREE_ENTRY: CatalogEntry = {
  ...OTHER_ENTRY,
  id: 'songe-creux-sans-alcool',
  name: 'Songe Creux Sans Alcool',
  alcoholByVolume: 0,
  alcoholFree: true,
}

export const ENTRIES: CatalogEntry[] = [
  {
    id: ENTRY.id,
    name: ENTRY.name,
    color: ENTRY.color,
    alcoholByVolume: ENTRY.alcoholByVolume,
    alcoholFree: false,
    catalogPhoto: null,
    memberCount: 48,
    codeCount: 1,
    toCheck: false,
  },
  OTHER_ENTRY,
]

const entryOf = ({
  id,
  name,
  color,
  alcoholByVolume,
  alcoholFree,
  catalogPhoto,
}: ReviewedBeer): CatalogEntry => ({
  id,
  name,
  color,
  alcoholByVolume,
  alcoholFree,
  catalogPhoto,
  memberCount: 12,
  codeCount: 1,
  toCheck: false,
})

export const DUPLICATES: CatalogEntry[] = [
  { ...entryOf({ ...BEER, alcoholFree: false }), memberCount: 1, toCheck: true },
  entryOf(KNOWN_BEER),
  entryOf(LONG_BEER),
]

const FACTICE: BreweryEntry = {
  id: 'factice',
  name: 'Brasserie de la Factice',
  country: 'be',
  city: 'Faussebourg-sur-Escaut',
  foundedIn: 1897,
  coordinates: { latitude: 50.6, longitude: 3.6 },
  story: null,
  logo: LOGOS.factice,
}

export const BREWERIES: BreweryEntry[] = [FACTICE]

export const BREWERIES_WITHOUT_LOGO: BreweryEntry[] = [{ ...FACTICE, logo: null }]

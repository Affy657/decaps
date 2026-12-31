import type { Page } from '@playwright/test'
import { PROFILE } from './account'
import {
  answerWith,
  DAY,
  LONG_NAME,
  many,
  nameAt,
  openAtExtremes,
  story,
  usernameAt,
  WIDEST_DESCRIPTION,
  WIDEST_FEEDBACK,
  WIDEST_USERNAME,
} from './extremes'

const FULL_QUEUE = 100
const MOST_LOOK_ALIKES = 3
const BEERS = 300
const BREWERIES = 300
const LONGEST_HOST_PART = 60
const GTIN = '02000000000909'

const beer = {
  id: 'extreme',
  name: LONG_NAME,
  brand: LONG_NAME,
  variant: LONG_NAME,
  style: null,
  color: null,
  alcoholByVolume: null,
  format: 'plasticBottle150',
  volumeCentiliters: 150,
  catalogPhoto: null,
}
const EVERY_BEER_GAP = [
  'brand',
  'variant',
  'style',
  'color',
  'alcoholByVolume',
  'format',
  'photo',
  'brewery',
  'story',
]
const EVERY_CORRECTION = [
  { field: 'name', value: LONG_NAME },
  { field: 'brand', value: LONG_NAME },
  { field: 'variant', value: LONG_NAME },
  { field: 'style', value: LONG_NAME },
  { field: 'color', value: 'red' },
  { field: 'alcoholByVolume', value: '14.5' },
]
const entryAt = (place: number) => ({
  id: `beer-${place}`,
  name: nameAt(place),
  color: 'red',
  alcoholByVolume: 14.5,
  alcoholFree: false,
  catalogPhoto: null,
})
const memberAt = (place: number) => ({
  username: usernameAt(place),
  badgeColor: 'red',
  photo: null,
})

const ANSWERS = {
  '/api/me': { ...PROFILE, username: WIDEST_USERNAME, additionsBlocked: false, isAdmin: true },
  '/api/admin/second-check': { isSetUp: true, isOpen: true, recoveryCodesLeft: 10 },
  '/api/admin/reviews': {
    additions: many(FULL_QUEUE, (place) => ({
      id: `addition-${place}`,
      kind: ['newBeer', 'newCode', 'photo'][place % 3],
      gtin: GTIN,
      beer: { ...beer, name: nameAt(place) },
      member: usernameAt(place),
      addedAt: DAY,
      photo: '/api/admin/additions/extreme/photo',
      backPhoto: '/api/admin/additions/extreme/back-photo',
      typedName: LONG_NAME,
      origin: LONG_NAME,
      lookAlikes: many(MOST_LOOK_ALIKES, entryAt),
      similarCode: { gtin: GTIN, beer: entryAt(place) },
    })),
    extras: many(FULL_QUEUE, (place) => ({
      id: `can-${place}`,
      gtin: GTIN,
      extra: {
        id: `can-${place}`,
        name: nameAt(place),
        family: 'energyDrink',
        format: 'slimCan25',
        catalogPhoto: null,
        ownPhoto: null,
      },
      typedName: LONG_NAME,
      member: usernameAt(place),
      addedAt: DAY,
      photo: '/api/admin/additions/extreme/photo',
    })),
    claims: many(FULL_QUEUE, (place) => ({
      id: `claim-${place}`,
      gtin: GTIN,
      disputed: entryAt(place),
      right: entryAt(place + 1),
      name: null,
      member: usernameAt(place),
      claimedAt: DAY,
    })),
    changeRequests: many(FULL_QUEUE, (place) => ({
      id: `change-${place}`,
      beer: { ...beer, name: nameAt(place) },
      corrections: EVERY_CORRECTION,
      member: usernameAt(place),
      requestedAt: DAY,
    })),
    reports: many(FULL_QUEUE, (place) => ({
      ...memberAt(place),
      id: `report-${place}`,
      subject: 'description',
      reportedPhoto: null,
      content: WIDEST_DESCRIPTION,
      isShown: true,
      reportedAt: DAY,
    })),
    feedback: many(FULL_QUEUE, (place) => ({
      ...memberAt(place),
      id: `feedback-${place}`,
      kind: 'idea',
      text: WIDEST_FEEDBACK,
      sentAt: DAY,
    })),
    suspendedMembers: many(FULL_QUEUE, (place) => ({ ...memberAt(place), deletionAt: DAY })),
  },
  '/api/admin/catalog-gaps': {
    beerCount: 12_345,
    beers: many(FULL_QUEUE, (place) => ({
      ...entryAt(place),
      memberCount: 12_345,
      addedAt: DAY,
      toCheck: place % 2 === 0,
      isBlank: place % 3 === 0,
      gaps: EVERY_BEER_GAP,
    })),
    toFindCount: 12_345,
    toFind: many(FULL_QUEUE, (place) => ({
      ...entryAt(place),
      memberCount: 0,
      addedAt: null,
      toCheck: false,
      isBlank: place % 3 === 0,
      gaps: EVERY_BEER_GAP,
    })),
    breweryCount: 12_345,
    breweries: many(FULL_QUEUE, (place) => ({
      id: `brewery-${place}`,
      name: nameAt(place),
      beerCount: 12_345,
      isBlank: place % 2 === 0,
      gaps: ['city', 'foundedIn', 'story', 'coordinates'],
    })),
  },
  '/api/admin/beers': many(BEERS, (place) => ({
    ...entryAt(place),
    memberCount: 12_345,
    codeCount: 1234,
    toCheck: place % 2 === 0,
  })),
  '/api/admin/usage': {
    weeks: many(6, (place) => ({
      startsOn: `2026-10-${12 + place}`,
      memberCount: 12_345,
      scanCount: 98_765,
      addedBeerCount: 88_888 - place,
      followCount: 44_444,
      sentBeerCount: place,
    })),
    joinedCount: 12_345,
    returnedCount: 10_000,
  },
  '/api/admin/assistant': {
    address: `https://${'d'.repeat(LONGEST_HOST_PART)}.example/api/mcp`,
    access: { approvedAt: DAY, expiresAt: DAY, lastUsedAt: DAY },
    repairCount: 1234,
    repairs: many(FULL_QUEUE, (place) => ({
      id: `repair-${place}`,
      kind: ['beersMerged', 'additionApproved', 'codeMoved', 'extraCorrected'][place % 4],
      beerId: `beer-${place}`,
      beerName: nameAt(place),
      codes: place % 4 === 0 ? many(MOST_LOOK_ALIKES, () => '02000000000015') : ['02000000000015'],
      before: nameAt(place + 1),
      repairedAt: DAY,
    })),
    factCount: 12_345,
    facts: many(FULL_QUEUE, (place) => ({
      id: `fact-${place}`,
      beerId: `beer-${place}`,
      breweryId: null,
      entryName: nameAt(place),
      field: 'story',
      value: '',
      story,
      source: `https://${'w'.repeat(LONGEST_HOST_PART)}.example/histoire`,
      filledAt: DAY,
      isUndone: place % 3 === 0,
    })),
  },
  '/api/admin/breweries': many(BREWERIES, (place) => ({
    id: `brewery-${place}`,
    name: nameAt(place),
    country: 'cd',
    city: LONG_NAME,
    foundedIn: 1040,
    coordinates: { latitude: -89.12345, longitude: -179.12345 },
    story,
    logo: null,
  })),
  '/api/admin/beers/extreme': {
    ...beer,
    catalogPhotos: [],
    memberCount: 12_345,
    toCheck: true,
    info: { brewery: 'brewery-0', story },
    codes: many(60, () => ({
      gtin: GTIN,
      isPack: false,
      format: 'plasticBottle150',
      volumeCentiliters: 150,
    })),
  },
  '/api/admin/members/Lucas/additions': {
    username: WIDEST_USERNAME,
    badgeColor: 'green',
    memberSince: DAY,
    blockedAt: null,
    blockedUntil: DAY,
    deletionAt: null,
    strikes: many(3, (place) => ({
      id: `strike-${place}`,
      reason: 'fakeBeer',
      beerName: nameAt(place),
      givenAt: DAY,
      expiresAt: DAY,
    })),
    nextStrike: 'additionsBlocked',
    addedCount: 12_345,
    rejectedCount: 1234,
    latest: many(50, (place) => ({
      id: `latest-${place}`,
      photo: null,
      beerName: nameAt(place),
      status: 'toCheck',
      addedAt: DAY,
    })),
  },
}

async function openAdminAtExtremes(page: Page, address: string): Promise<void> {
  await openAtExtremes(page, '/legal')
  await answerWith(page, ANSWERS)
  await page.goto(address)
}

export const EXTREME_ADMIN_SCREENS = [
  '/app/admin/reviews',
  '/app/admin/queues/changes',
  '/app/admin/queues/incompleteBeers',
  '/app/admin/queues/incompleteBreweries',
  '/app/admin/queues/beersToFind',
  '/app/admin/reviews/addition-0',
  '/app/admin/reviews/addition-1',
  '/app/admin/extras/can-0',
  '/app/admin/claims/claim-0',
  '/app/admin/changes/change-0',
  '/app/admin/reports/report-0',
  '/app/admin/feedback/feedback-0',
  '/app/admin/beers',
  '/app/admin/merge?search=can',
  '/app/admin/beers/extreme',
  '/app/admin/beers/new?code=02000000000909&beer=extreme&name=can',
  '/app/admin/codes/02000000000909?beer=beer-0&name=can&search=can',
  '/app/admin/codes/02000000000909?beer=beer-0&name=can&other=beer-1&otherName=can',
  '/app/admin/breweries',
  '/app/admin/breweries/brewery-0',
  '/app/admin/members/Lucas',
  '/app/admin/usage',
  '/app/admin/assistant',
].map((address) => ({ address, name: address, open: openAdminAtExtremes }))

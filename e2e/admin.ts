import { expect, type Page } from '@playwright/test'
import { answerMember, EXTRAS, PROFILE } from './account'

const NOW = '2026-12-24T12:00:00Z'
const BEER = {
  id: 'canular-cerise',
  name: 'Canular Cerise',
  brand: null,
  variant: null,
  style: null,
  color: null,
  alcoholByVolume: null,
  format: 'bottle33',
  volumeCentiliters: 33,
  catalogPhoto: null,
}
const CAN_PICTURE = '/src/features/beers/sample-photos/houblon-fictif-rouge-can50.webp'
const PHOTOGRAPHED_BEER = {
  ...BEER,
  format: 'can50',
  catalogPhoto: { small: CAN_PICTURE, large: CAN_PICTURE },
}
const ADDITION = {
  id: 'new-beer',
  kind: 'newBeer',
  gtin: '02000000000909',
  beer: BEER,
  member: 'Lucas',
  addedAt: NOW,
  photo: '/api/admin/additions/new-beer/photo',
  backPhoto: '/api/admin/additions/new-beer/back-photo',
  typedName: null,
  origin: 'Brasserie du Canular, Lille',
  lookAlikes: [
    {
      id: 'factice',
      name: 'Factice',
      color: 'black',
      alcoholByVolume: 5.5,
      alcoholFree: false,
      catalogPhoto: null,
    },
  ],
  similarCode: {
    gtin: '02000017000909',
    beer: {
      id: 'factice',
      name: 'Factice',
      color: 'black',
      alcoholByVolume: 5.5,
      alcoholFree: false,
      catalogPhoto: null,
    },
  },
}
const NO_CLUE = { typedName: null, origin: null, lookAlikes: [], similarCode: null }
const CAN_TO_CHECK = {
  id: 'can',
  gtin: '02000000000909',
  extra: EXTRAS[1]?.extra,
  typedName: null,
  member: 'Lucas',
  addedAt: NOW,
  photo: '/api/admin/extra-additions/can/photo',
}
const CLAIM = {
  id: 'disputed-code',
  gtin: '02000000000909',
  disputed: {
    id: BEER.id,
    name: BEER.name,
    color: 'red',
    alcoholByVolume: 5.5,
    alcoholFree: false,
    catalogPhoto: null,
  },
  right: {
    id: 'factice',
    name: 'Factice',
    color: 'black',
    alcoholByVolume: 5.5,
    alcoholFree: false,
    catalogPhoto: null,
  },
  name: null,
  member: 'Lucas',
  claimedAt: NOW,
}
const CHANGE = {
  id: 'other-color',
  beer: { ...BEER, color: 'blonde' },
  corrections: [{ field: 'color', value: 'red' }],
  member: 'Lucas',
  requestedAt: NOW,
}
const SEVERAL_CHANGES = {
  ...CHANGE,
  id: 'several-changes',
  corrections: [
    { field: 'name', value: 'Canular Griotte' },
    { field: 'color', value: 'red' },
    { field: 'alcoholByVolume', value: '5.5' },
  ],
}
const REPORT = {
  id: 'reported-description',
  subject: 'description',
  username: 'Hugo',
  badgeColor: 'blonde',
  photo: null,
  reportedPhoto: null,
  content: 'Une description à revoir',
  isShown: true,
  reportedAt: NOW,
}
const CHANGED_SINCE = { ...REPORT, id: 'changed-since', isShown: false }
const FEEDBACK = {
  id: 'received-idea',
  kind: 'idea',
  text: 'Trier la collection par marque.',
  username: 'Lucas',
  badgeColor: 'green',
  photo: null,
  sentAt: NOW,
}
const SUSPENDED = {
  username: 'Hugo',
  badgeColor: 'blonde',
  photo: null,
  deletionAt: '2027-01-27T12:00:00Z',
}
const ENTRIES = [
  {
    id: 'la-factice',
    name: 'La Factice',
    color: 'blonde',
    alcoholByVolume: 5.5,
    alcoholFree: false,
    memberCount: 9,
    codeCount: 2,
    toCheck: false,
    catalogPhoto: null,
  },
  {
    id: 'factice',
    name: 'Factice',
    color: 'black',
    alcoholByVolume: 5.5,
    alcoholFree: false,
    memberCount: 2,
    codeCount: 1,
    toCheck: false,
    catalogPhoto: null,
  },
]
const BREWERIES = [
  {
    id: 'brasserie-de-la-factice',
    name: 'Brasserie de la Factice',
    country: 'be',
    city: 'Faussebourg',
    foundedIn: 1897,
    coordinates: { latitude: 50.61, longitude: 3.39 },
    story: { french: 'Une brasserie pour de faux.', english: 'A make-believe brewery.' },
    logo: '/src/features/breweries/sample-logos/factice.webp',
  },
  {
    id: 'brasserie-au-nom-interminable',
    name: 'Brasserie Artisanale du Vieux Moulin de Saint-Glinglin-les-Bains',
    country: 'cd',
    city: null,
    foundedIn: null,
    coordinates: null,
    story: null,
    logo: null,
  },
]
const TO_COMPLETE = {
  id: 'la-factice',
  name: 'La Factice',
  color: 'blonde',
  catalogPhoto: null,
  memberCount: 9,
  addedAt: null,
  toCheck: false,
  isBlank: false,
  gaps: ['format', 'photo', 'story'],
}
const EVERY_GAP = [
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
const beerToFind = (id: string) => ({
  ...TO_COMPLETE,
  id,
  name: 'Bobard Ambrée',
  color: 'amber',
  memberCount: 0,
})
const GAPS = {
  beerCount: 1240,
  beers: [
    { ...TO_COMPLETE, id: BEER.id, name: BEER.name, color: null, isBlank: true, gaps: EVERY_GAP },
    {
      ...TO_COMPLETE,
      id: 'long-name',
      name: 'Brasserie Artisanale du Vieux Moulin Triple Réserve Interminable',
      addedAt: NOW,
      toCheck: true,
      gaps: EVERY_GAP,
    },
    { ...TO_COMPLETE, id: 'one' },
    { ...TO_COMPLETE, id: 'two' },
    { ...TO_COMPLETE, id: 'three' },
    { ...TO_COMPLETE, id: 'four' },
  ],
  toFindCount: 563,
  toFind: ['five', 'six', 'seven', 'eight', 'nine', 'ten'].map((id) => beerToFind(id)),
  breweryCount: 2,
  breweries: BREWERIES.map(({ id, name, country, city }, index) => ({
    id,
    name,
    country,
    city,
    beerCount: 4,
    isBlank: index === 1,
    gaps: ['city', 'foundedIn', 'story', 'coordinates'],
  })),
}
const LATEST = ['toCheck', 'approved', 'rejected'].map((status) => ({
  id: status,
  photo: null,
  beerName: BEER.name,
  status,
  addedAt: NOW,
}))

const MEMBER = {
  username: 'Lucas',
  badgeColor: 'green',
  memberSince: NOW,
  blockedAt: null,
  blockedUntil: '2027-01-27T12:00:00Z',
  deletionAt: null,
  strikes: [
    {
      id: 'fake-beer',
      reason: 'fakeBeer',
      beerName: BEER.name,
      givenAt: NOW,
      expiresAt: '2027-06-24T12:00:00Z',
    },
    {
      id: 'abusive-reports',
      reason: 'abusiveReports',
      beerName: null,
      givenAt: NOW,
      expiresAt: '2027-06-24T12:00:00Z',
    },
  ],
  nextStrike: 'additionsBlocked',
  addedCount: 3,
  rejectedCount: 1,
  latest: LATEST,
}

const FACT = {
  id: 'city',
  beerId: null,
  breweryId: BREWERIES[0].id,
  entryName: BREWERIES[0].name,
  field: 'city',
  value: 'Faussebourg',
  story: null,
  source: 'https://www.brasserie-de-la-factice.example/histoire',
  filledAt: NOW,
  isUndone: false,
}
const REPAIR = {
  id: 'merged',
  kind: 'beersMerged',
  beerId: BEER.id,
  beerName: BEER.name,
  codes: ['02000000000046'],
  before: 'Bobard ambre',
  repairedAt: NOW,
}
const ASSISTANT = {
  address: 'https://decaps.example/api/mcp',
  access: { approvedAt: NOW, expiresAt: '2027-01-23T12:00:00Z', lastUsedAt: NOW },
  repairCount: 6,
  repairs: [
    REPAIR,
    {
      ...REPAIR,
      id: 'replaced',
      kind: 'codeReplaced',
      codes: ['02000000000015'],
      before: '02000000000022',
    },
    { ...REPAIR, id: 'moved', kind: 'codeMoved', beerId: null, codes: ['02000000000039'] },
    {
      ...REPAIR,
      id: 'approved',
      kind: 'additionApproved',
      codes: ['02000000000053'],
      before: BEER.name,
    },
    { ...REPAIR, id: 'renamed', kind: 'additionApproved', codes: ['02000000000060'] },
    { ...REPAIR, id: 'corrected', kind: 'extraCorrected', beerId: null, codes: ['02000000000077'] },
  ],
  factCount: 3,
  facts: [
    FACT,
    { ...FACT, id: 'undone', field: 'foundedIn', value: '1897', isUndone: true },
    {
      ...FACT,
      id: 'story',
      beerId: BEER.id,
      breweryId: null,
      entryName: BEER.name,
      field: 'story',
      value: '',
      story: BREWERIES[0].story,
    },
  ],
}

const WEEK = {
  memberCount: 9,
  scanCount: 97,
  addedBeerCount: 52,
  followCount: 14,
  sentBeerCount: 0,
}
const USAGE = {
  weeks: [
    { ...WEEK, startsOn: '2026-12-14', scanCount: 1240 },
    { ...WEEK, startsOn: '2026-12-21', memberCount: 4 },
  ],
  joinedCount: 17,
  returnedCount: 11,
}

const ANSWERS = {
  '/api/me': { ...PROFILE, additionsBlocked: false, isAdmin: true },
  '/api/admin/second-check': { isSetUp: true, isOpen: true, recoveryCodesLeft: 2 },
  '/api/admin/reviews': {
    additions: [
      ADDITION,
      {
        ...ADDITION,
        id: 'new-code',
        kind: 'newCode',
        ...NO_CLUE,
        similarCode: ADDITION.similarCode,
      },
      { ...ADDITION, id: 'photo', kind: 'photo', ...NO_CLUE },
      { ...ADDITION, id: 'better-photo', kind: 'photo', beer: PHOTOGRAPHED_BEER, ...NO_CLUE },
    ],
    extras: [CAN_TO_CHECK],
    claims: [CLAIM, { ...CLAIM, id: 'typed-name', right: null, name: 'Factice' }],
    changeRequests: [CHANGE, SEVERAL_CHANGES],
    reports: [REPORT, CHANGED_SINCE],
    feedback: [FEEDBACK],
    suspendedMembers: [SUSPENDED],
  },
  '/api/admin/catalog-gaps': GAPS,
  '/api/admin/beers': ENTRIES,
  '/api/admin/beers/la-factice': {
    ...BEER,
    id: 'la-factice',
    name: 'La Factice',
    color: 'blonde',
    memberCount: 9,
    toCheck: false,
    catalogPhoto: null,
    catalogPhotos: [],
    info: { brewery: BREWERIES[1].id, story: BREWERIES[0].story },
    codes: [
      { gtin: '02000000000909', isPack: false, format: 'bottle33', volumeCentiliters: 33 },
      { gtin: '02000000000169', isPack: true, format: null, volumeCentiliters: null },
    ],
  },
  '/api/admin/breweries': BREWERIES,
  '/api/admin/usage': USAGE,
  '/api/admin/assistant': ASSISTANT,
  '/api/admin/members/Lucas/additions': MEMBER,
  '/api/admin/members/Hugo/additions': { ...MEMBER, ...SUSPENDED },
}

export const ADMIN_SCREENS = [
  '/app/settings',
  '/app/admin/reviews',
  '/app/admin/queues/incompleteBeers',
  '/app/admin/queues/incompleteBreweries',
  '/app/admin/queues/beersToFind',
  '/app/admin/reviews/new-beer',
  '/app/admin/reviews/new-code',
  '/app/admin/reviews/photo',
  '/app/admin/reviews/better-photo',
  '/app/admin/extras/can',
  '/app/admin/claims/disputed-code',
  '/app/admin/claims/typed-name',
  '/app/admin/changes/other-color',
  '/app/admin/changes/several-changes',
  '/app/admin/beers',
  '/app/admin/beers/la-factice',
  '/app/admin/beers/new',
  '/app/admin/beers/new?code=02000000000909&beer=la-factice&name=La+Factice',
  '/app/admin/codes/02000000000909?beer=la-factice&name=La+Factice&search=fac',
  '/app/admin/codes/02000000000909?beer=la-factice&name=La+Factice&other=factice&otherName=Factice',
  '/app/admin/breweries',
  '/app/admin/breweries/brasserie-de-la-factice',
  '/app/admin/reports/reported-description',
  '/app/admin/reports/changed-since',
  '/app/admin/feedback/received-idea',
  '/app/admin/merge?beer=la-factice&name=La+Factice&other=factice&otherName=Factice',
  '/app/admin/members/Lucas',
  '/app/admin/members/Hugo',
  '/app/admin/second-check',
  '/app/admin/usage',
  '/app/admin/assistant',
  '/app/admin/assistant/authorization',
]

export async function answerAdmin(page: Page): Promise<void> {
  await answerMember(page)
  for (const [path, json] of Object.entries(ANSWERS)) {
    await page.route(
      ({ pathname }) => pathname === path,
      (route) => route.fulfill({ json }),
    )
  }
}

export async function openAsAdmin(page: Page, address: string): Promise<void> {
  await answerAdmin(page)
  await page.goto(address)
  await expect(page.locator('main').locator('h2, form, li a').first()).toBeVisible()
}

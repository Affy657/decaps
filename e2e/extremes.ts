import type { Page } from '@playwright/test'
import { BEER_FORMATS } from '../apps/web/src/shared/domain/format'
import {
  answerMember,
  BEER_TO_FIND,
  CATALOG_BEER,
  NOTIFICATION_KINDS,
  PROFILE,
  seenByOthers,
  thenSearching,
  thenTouching,
} from './account'
import { CAN_PICTURE, takeBetterPhoto, takePhoto } from './beerPhoto'
import { showToCamera } from './camera'
import { recapScreens } from './recap'
import { SAMPLE_COLLECTION } from './sampleCollection'
import { addUnknownBeer, answerCode, answerSuggestions, CODE, notOwned } from './scan'
import { scoresOf } from './scores'

const LONGEST_NAME = 160
const LONGEST_TYPED_TEXT = 80
const LONGEST_USERNAME = 20
const LONGEST_DESCRIPTION = 80
const LONGEST_STORY = 600
const LONGEST_TITLE = 40
const MOST_BEERS_IN_SERIES = 24
const LONGEST_FEEDBACK = 1000
const FRIENDS = 150
const BEERS = 400
const FEED = 100
const CARDS = 20
export const DAY = '2026-12-22T12:00:00Z'

const ONE_WORD = 'Anticonstitutionnellement'.repeat(7).slice(0, LONGEST_NAME)
export const LONG_NAME = 'La Très Véritable et Très Ancienne Bière Inventée du Canular '
  .repeat(3)
  .slice(0, LONGEST_NAME)
  .trim()
export const WIDEST_USERNAME = 'W'.repeat(LONGEST_USERNAME)
const THEIR_USERNAME = 'M'.padStart(LONGEST_USERNAME, 'W')
export const WIDEST_DESCRIPTION = 'W'.repeat(LONGEST_DESCRIPTION)
export const WIDEST_FEEDBACK = 'W'.repeat(LONGEST_FEEDBACK)

const BADGE_COLORS = ['green', 'amber', 'red', 'brown', 'blonde', 'black']
const TIERS = ['brewer', 'emerald', 'ruby', 'gold', 'silver', 'copper', null]
const WORDS = ['yourKind', 'loved', 'knowIt', 'lookAtTheLabel']
export const pick = <Value>(values: readonly Value[], place: number) =>
  values[place % values.length]
export const many = <Value>(count: number, build: (place: number) => Value) =>
  Array.from({ length: count }, (_, place) => build(place))

export const usernameAt = (place: number) =>
  pick(
    [
      `${place}`.padEnd(LONGEST_USERNAME, 'W'),
      `Maximilienne-Mira${place}`.slice(0, LONGEST_USERNAME),
      `Léo${place}`,
    ],
    place,
  ) ?? ''
const memberAt = (place: number) => ({
  username: usernameAt(place),
  badgeColor: pick(BADGE_COLORS, place),
  tier: pick(TIERS, place),
  photo: null,
})
export const nameAt = (place: number) =>
  pick([LONG_NAME, 'Pipeau', ONE_WORD, 'Brasserie Imaginaire Triple'], place) ?? ''

const PHOTO_TO_RETAKE = 4
const EVERY_FORMAT = BEER_FORMATS.map((format) => ({
  format,
  volumeCentiliters: null,
  addedAt: DAY,
  correctableCode: null,
}))
const beers = many(BEERS, (place) => ({
  ...SAMPLE_COLLECTION.beers[place % SAMPLE_COLLECTION.beers.length],
  id: `beer-${place}`,
  name: nameAt(place),
  ownPhotos:
    place === PHOTO_TO_RETAKE
      ? EVERY_FORMAT.map(({ format }) => ({ format, address: CAN_PICTURE }))
      : [],
  missingPhotos:
    place === 0 || place === PHOTO_TO_RETAKE ? EVERY_FORMAT.map(({ format }) => format) : [],
  awaitedFields: place === 0 ? ['style', 'color', 'alcoholByVolume'] : [],
  formats:
    place === 0 ? EVERY_FORMAT : EVERY_FORMAT.slice(place % 30, (place % 30) + 1 + (place % 4)),
  knownFormats: BEER_FORMATS,
}))
const extras = many(BEERS, (place) => ({
  extra: {
    id: `can-${place}`,
    name: nameAt(place),
    family: 'energyDrink',
    format: pick(['slimCan25', 'can50'], place),
    catalogPhoto: null,
    ownPhoto: null,
  },
  addedAt: DAY,
  rating: 4.5,
  liked: true,
}))
const THEIR_EXTRAS = seenByOthers(extras)
const colors = ['blonde', 'white', 'amber', 'red', 'brown', 'black'].map((color, place) => ({
  color,
  beerCount: 12_345 - place * 2000,
}))

const members = many(FRIENDS, (place) => ({
  ...memberAt(place),
  beerCount: 12_345 - place * 7,
  followed: place % 2 === 0,
}))
const piles = many(FRIENDS, (place) => ({
  ...memberAt(place),
  username: place === 90 ? PROFILE.username : usernameAt(place),
  isYou: place === 90,
  beerCount: 12_345 - place * 7,
  colors,
  scores: scoresOf(12_345 - place * 7),
}))
const worldPlaceAt = (place: number) => ({
  ...memberAt(place),
  username: place === 12_345 ? PROFILE.username : usernameAt(place),
  isYou: place === 12_345,
  beerCount: 23_456 - place,
  colors,
  scores: scoresOf(23_456 - place),
  place: place + 1,
  rank: place + 1,
})
const world = [...many(100, worldPlaceAt), ...[12_344, 12_345, 12_346].map(worldPlaceAt)]
const describe = (place: number) => ({
  beerId: `beer-${place}`,
  beerName: nameAt(place),
  beerColor: 'red',
  catalogPhoto: null,
  format: 'plasticBottle150',
})
const feed = many(FEED, (place) => ({
  ...memberAt(place < 60 ? 0 : place),
  memberPhoto: null,
  ...describe(place),
  rating: 4.5,
  addedAt: DAY,
  discovered: place % 3 === 0,
  cheers: { yours: place % 2 === 0, others: many(FRIENDS, usernameAt).slice(0, place) },
}))
const sentBeer = (place: number) => ({
  id: `beer-${place}`,
  name: nameAt(place),
  color: 'red',
  format: 'can50',
  catalogPhoto: null,
})
const senders = many(CARDS, (place) => ({
  ...memberAt(place),
  word: pick(WORDS, place),
  rating: 4.5,
}))

const LEVEL = {
  progress: {
    experience: 1_234_567,
    level: 156,
    levelProgress: 0.99,
    remainingExperience: 12_345,
    tier: 'brewer',
  },
  firstTimes: { ...SAMPLE_COLLECTION.firstTimes, brandCount: 1234 },
}

export const story = {
  french: 'Une histoire interminable de houblon et de rideaux rouges. '
    .repeat(11)
    .slice(0, LONGEST_STORY),
  english: 'x'.repeat(LONGEST_STORY),
}
const catalogBeer = {
  ...CATALOG_BEER,
  id: 'extreme',
  name: LONG_NAME,
  brand: LONG_NAME,
  variant: LONG_NAME,
  friends: many(FRIENDS, (place) => ({
    ...memberAt(place),
    formats: ['bottle33'],
    rating: place % 3 === 0 ? null : 4.5,
  })),
  totals: { memberCount: 123_456, ratingCount: 123_456, averageRating: 4.5, likeCount: 123_456 },
  info: { brewery: { id: 'extreme', name: LONG_NAME, country: 'cd' }, story },
  cheers: many(FRIENDS, usernameAt),
  completedBy: many(FRIENDS, usernameAt),
  sentBy: senders,
}

const THEIR_PROFILE = {
  ...PROFILE,
  ...memberAt(0),
  username: THEIR_USERNAME,
  description: WIDEST_DESCRIPTION,
  favorites: many(4, describe),
  followed: true,
  beerCount: 12_345,
  formatCount: 54_321,
  colors,
  averageRating: 4.5,
  level: 156,
  commonBeerCount: 12_345,
  extraCount: 12_345,
}

const THEIR_BEERS = beers.map((beer) => ({ ...beer, rating: 0.5 }))

const ANSWERS: Record<string, unknown> = {
  '/api/me': {
    ...PROFILE,
    username: WIDEST_USERNAME,
    description: WIDEST_DESCRIPTION,
  },
  '/api/me/collection': {
    ...SAMPLE_COLLECTION,
    ...LEVEL,
    beers,
    favorites: beers.slice(0, 4).map(({ id }) => id),
  },
  '/api/me/following': members,
  '/api/me/followers': members,
  '/api/me/blocked-members': members,
  '/api/members': members.slice(0, 20),
  '/api/me/leaderboard': piles,
  '/api/me/leaderboard/world': world,
  '/api/me/leaderboard/world/ranks': scoresOf(12_345),
  '/api/me/feed': feed,
  '/api/me/additions': many(50, (place) => ({
    id: `addition-${place}`,
    beerId: `beer-${place}`,
    beerName: nameAt(place),
    kind: pick(['newBeer', 'newCode', 'photo'], place),
    status: pick(['toCheck', 'approved', 'rejected'], place),
    addedAt: DAY,
  })),
  '/api/me/extras': extras,
  '/api/me/sessions': [],
  '/api/me/passkeys': many(10, (place) => ({
    id: `passkey-${place}`,
    credential: `passkey-${place}`,
    manager: 'microsoftPasswordManager',
    system: 'android',
    browser: 'samsungInternet',
    createdAt: DAY,
    lastUsedOn: null,
  })),
  '/api/me/wishes': many(BEERS, (place) => ({
    ...sentBeer(place),
    format: place % 4 === 0 ? null : 'can50',
    isToFind: place % 3 === 0,
  })),
  '/api/series': many(60, (place) => ({
    id: `series-${place}`,
    category: pick(['brand', 'style', 'region', 'theme'], place),
    title: {
      french: pick([ONE_WORD, LONG_NAME, 'Les introuvables'], place)?.slice(0, LONGEST_TITLE),
      english: 'Nowhere to be found',
    },
    story,
    beers: many(place === 2 ? 2 : MOST_BEERS_IN_SERIES, (beer) => ({
      ...sentBeer(beer * (place + 1)),
      format: beer % 4 === 0 ? null : 'can50',
      isToFind: beer % 3 === 0,
    })),
  })),
  '/api/me/sent-beers': {
    received: senders.map((sentBy, place) => ({ sentBy, beer: sentBeer(place) })),
    tasted: many(CARDS, (place) => ({
      ...memberAt(place),
      beer: sentBeer(place),
      rating: 0.5,
      ownRating: 4.5,
    })),
  },
  '/api/me/notifications/new': { count: 100 },
  '/api/me/notifications': many(100, (place) => ({
    id: `notification-${place}`,
    kind: pick(NOTIFICATION_KINDS, place),
    sender: pick(NOTIFICATION_KINDS, place)?.endsWith('Approved') ? null : memberAt(place),
    beer: pick(NOTIFICATION_KINDS, place) === 'newFollower' ? null : sentBeer(place),
    receivedAt: DAY,
    isNew: true,
    earnedExperience: pick(NOTIFICATION_KINDS, place)?.endsWith('Approved') ? 2000 : 0,
  })),
  '/api/beers/extreme': catalogBeer,
  '/api/beers/mystery': { ...BEER_TO_FIND, id: 'mystery', name: LONG_NAME },
  '/api/breweries': many(300, (place) => ({
    id: `brewery-${place}`,
    name: nameAt(place),
    country: pick(['cd', 'fr', 'be', 'vc', 'jp'], place),
    city: place % 7 === 0 ? null : nameAt(place),
    coordinates:
      place % 11 === 0
        ? null
        : { latitude: ((place * 37) % 120) - 50, longitude: ((place * 61) % 340) - 170 },
    beers: beers.slice(place, place + 12).map(({ id }) => id),
    logo: place % 3 === 0 ? null : '/src/features/breweries/sample-logos/pipeau.webp',
  })),
  '/api/breweries/extreme': {
    id: 'extreme',
    name: LONG_NAME,
    country: 'cd',
    city: LONG_NAME,
    foundedIn: 1040,
    story,
    beers: beers.slice(0, 200).map(({ id }) => id),
    logo: null,
  },
  '/api/members/Lucas': THEIR_PROFILE,
  '/api/members/Lucas/collection': THEIR_BEERS,
  [`/api/members/${THEIR_USERNAME}/collection`]: THEIR_BEERS,
  '/api/members/Lucas/extras': THEIR_EXTRAS,
  [`/api/members/${THEIR_USERNAME}/extras`]: THEIR_EXTRAS,
  '/api/beers': many(5, (place) => ({
    id: `beer-${place}`,
    name: nameAt(place),
    color: 'blonde',
    alcoholByVolume: 99.9,
    alcoholFree: false,
    catalogPhoto: null,
  })),
}

const recipients = many(FRIENDS, (place) => ({
  ...memberAt(place),
  hasBeer: place % 5 === 3,
  isSent: place % 7 === 5,
}))

export async function answerWith(page: Page, answers: Readonly<Record<string, unknown>>) {
  await page.route(
    ({ pathname }) => pathname in answers,
    (route) => route.fulfill({ json: answers[new URL(route.request().url()).pathname] }),
  )
}

async function answerExtremes(page: Page): Promise<void> {
  await answerMember(page)
  await page.route(/\/api\/beers\/beer-\d+$/, (route) => {
    const id = new URL(route.request().url()).pathname.split('/').at(-1)
    return route.fulfill({ json: { ...catalogBeer, ...beers.find((beer) => beer.id === id) } })
  })
  await answerWith(page, ANSWERS)
  await page.route(/\/api\/me\/collection\/[^/]+\/recipients$/, (route) =>
    route.fulfill({ json: recipients }),
  )
}

export async function openAtExtremes(page: Page, address: string): Promise<void> {
  await answerExtremes(page)
  await page.goto(address)
}

async function openToVisitorAtExtremes(page: Page, address: string): Promise<void> {
  await page.route(/^https?:\/\/[^/]+\/api\//, (route) => route.fulfill({ status: 401, json: {} }))
  await answerWith(page, {
    '/api/profiles/lucas': THEIR_PROFILE,
    '/api/beers/extreme/public': { ...catalogBeer, formats: BEER_FORMATS },
  })
  await page.goto(address)
}

const openThen = thenTouching(openAtExtremes)

export const sendBeer = openThen('Envoyer à un ami', 'Léo2')

const scan =
  (answer: object, title = LONG_NAME) =>
  async (page: Page, address: string) => {
    await showToCamera(page, CODE)
    await openAtExtremes(page, address)
    await answerCode(page, answer)
    await page.getByRole('button', { name: 'Lancer la caméra' }).click()
    await page.getByRole('heading', { name: title }).waitFor()
  }

const WIDEST_TRAITS = { color: 'blonde', style: 'abbey', brand: LONG_NAME }

export async function scanNewBeer(page: Page, address: string): Promise<void> {
  await scan({
    ...notOwned,
    catalogBeer: { ...catalogBeer, id: beers[0]?.id },
    format: 'plasticBottle150',
    beerCount: 12_345,
    sentBy: senders,
    newTraits: WIDEST_TRAITS,
    progress: LEVEL.progress,
    nextProgress: LEVEL.progress,
  })(page, address)
  await page.getByRole('list', { name: 'Tes albums avancent' }).waitFor()
}

const suggestions = many(14, (place) => ({
  id: `suggestion-${place}`,
  name: nameAt(place),
  color: 'blonde',
  alcoholByVolume: 99.9,
  alcoholFree: false,
  catalogPhoto: null,
}))

const openLookAlikes = (count: number) => async (page: Page) => {
  await addUnknownBeer(page)
  await answerSuggestions(page, suggestions.slice(0, count))
  for (const field of ['Nom de la bière', 'Version', 'Brasserie ou pays']) {
    await page.getByLabel(field).fill(LONG_NAME.slice(0, LONGEST_TYPED_TEXT))
  }
  await page.getByText('Déjà au catalogue').waitFor()
  await page.getByLabel('Degré').fill('99,99999')
  await page.getByRole('radio', { name: '33 cl' }).check()
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await page.getByLabel('Degré').and(page.locator('[aria-invalid]')).waitFor()
}

const askAboutLookAlikes = (count: number, question: string) => async (page: Page) => {
  await openLookAlikes(count)(page)
  await page.getByLabel('Degré').fill('99,9')
  await page.getByRole('button', { name: 'Ajouter au catalogue' }).click()
  await page.getByRole('dialog', { name: question }).waitFor()
}

async function openDrinks(page: Page, address: string): Promise<void> {
  const drinks = many(20, (place) => ({
    name: nameAt(place),
    choice: null,
    centiliters: 5000,
    alcoholByVolume: 99.9,
    drunkAt: Date.now() - place,
  }))
  await page.addInitScript(
    (log) => localStorage.setItem('drink-log', log),
    JSON.stringify({ weight: 249.9, drinks }),
  )
  await openAtExtremes(page, address)
}

async function openRecentBeers(page: Page, address: string): Promise<void> {
  const recent = beers
    .slice(0, 4)
    .flatMap(({ id, formats }) => formats.slice(0, 1).map(({ format }) => `${id} ${format}`))
  await page.addInitScript(
    (kept) => localStorage.setItem('recent-beers', kept),
    JSON.stringify([{ centiliters: 5000, alcoholByVolume: 99.9 }, ...recent]),
  )
  await openAtExtremes(page, address)
  await page.getByRole('button', { name: 'Ajouter ce que j’ai bu' }).click()
  await page.getByRole('heading', { name: 'Récentes' }).waitFor()
}

async function openComparedPrices(page: Page, address: string): Promise<void> {
  const prices = many(20, (place) => ({
    name: nameAt(place),
    centiliters: place % 2 === 0 ? 5000 : 0.1,
    alcoholByVolume: place % 2 === 0 ? 99.9 : 0.1,
    price: 9999 - place,
  }))
  await page.addInitScript(
    (kept) => localStorage.setItem('compared-prices', kept),
    JSON.stringify(prices),
  )
  await openAtExtremes(page, address)
  await page.getByRole('heading', { name: 'Prix comparés' }).scrollIntoViewIfNeeded()
}

async function openGame(page: Page, address: string): Promise<void> {
  await page.addInitScript(() => localStorage.setItem('cap-queue-record', '99999'))
  await openAtExtremes(page, address)
}

async function openCanEntry(page: Page) {
  await addUnknownBeer(page)
  await page.getByRole('button', { name: 'Boisson énergisante' }).click()
  await page.getByLabel('Nom de la canette').fill(LONG_NAME.slice(0, LONGEST_TYPED_TEXT))
  await page.getByRole('button', { name: /^Ajouter à mes hors/ }).click()
  await page.getByText('Choisis son format.').waitFor()
}

const EXTREME_RECAP = {
  notifications: ANSWERS['/api/me/notifications'],
  earnedExperience: 88_000,
  progressBefore: { ...LEVEL.progress, level: 99, tier: 'emerald' },
  progress: LEVEL.progress,
}

export const EXTREME_SCREENS = [
  ...recapScreens(EXTREME_RECAP, answerExtremes),
  ...[
    '/app/collection',
    '/app/collection?layout=list',
    '/app/collection/beer-0',
    '/app/collection/beer-1',
    '/app/collection/beer-2',
    `/app/collection/beer-${PHOTO_TO_RETAKE}`,
    '/app/collection/extreme',
    '/app/collection/mystery',
    '/app/breweries',
    '/app/map',
    '/app/map?country=cd',
    '/app/breweries/extreme',
    '/app/wishes',
    '/app/series',
    '/app/series?category=brand',
    '/app/series?category=formats',
    '/app/series/series-0',
    '/app/series/series-1',
    '/app/activity',
    '/app/notifications',
    '/app/extras',
    '/app/extras?layout=list',
    '/app/friends',
    '/app/friends?places=whole',
    '/app/friends/world',
    '/app/friends/world?places=whole',
    '/app/friends?by=discoveries',
    '/app/friends/world?by=discoveries',
    '/app/friends/following',
    '/app/friends/followers',
    '/app/friends/search',
    '/app/profile',
    '/app/profile/edit',
    '/app/profile/favorites',
    '/app/profile/sent-beers',
    '/app/members/Lucas',
    '/app/members/Lucas/collection',
    '/app/members/Lucas/series',
    '/app/members/Lucas/series?category=brand',
    '/app/members/Lucas/series/series-0',
    '/app/members/Lucas/extras',
    '/app/members/Lucas/extras?layout=list',
    '/app/members/Lucas/comparison/beers',
    '/app/settings',
    '/app/settings/devices',
    '/app/settings/blocked',
    '/app/settings/data',
  ].map((address) => ({ address, name: address, open: openAtExtremes })),
  ...['/lucas', '/beers/extreme'].map((address) => ({
    address,
    name: address,
    open: openToVisitorAtExtremes,
  })),
  ...['/app/collection?search=a', '/app/wishes?search=a'].map((address) => ({
    address,
    name: `the suggestions of ${address}`,
    open: thenSearching(openAtExtremes),
  })),
  { address: '/app/game', name: 'a huge record', open: openGame },
  {
    address: `/app/collection/beer-0/formats/${BEER_FORMATS[0]}/photo`,
    name: 'the photo of a beer',
    open: async (page: Page, address: string) => {
      await showToCamera(page, CODE)
      await openAtExtremes(page, address)
      await takePhoto(page)
    },
  },
  {
    address: `/app/collection/beer-0/formats/${BEER_FORMATS[0]}/photo`,
    name: 'taking a photo',
    open: openAtExtremes,
  },
  {
    address: '/app/collection/beer-0/change',
    name: 'a better photo of a beer',
    open: async (page: Page, address: string) => {
      await showToCamera(page, CODE)
      await openAtExtremes(page, address)
      await takeBetterPhoto(page)
    },
  },
  { address: '/app/collection/beer-0', name: 'sending a beer', open: sendBeer },
  {
    address: '/app/members/Lucas',
    name: 'blocking a member',
    open: openThen('Plus d’actions', /^Bloquer/),
  },
  {
    address: '/app/collection/beer-0',
    name: 'every friend who has the beer',
    open: openThen(/^Tout voir/),
  },
  {
    address: '/app/collection/beer-0',
    name: 'removing a beer',
    open: openThen('Plus d’actions', 'Supprimer'),
  },
  { address: '/app/tools/blood-alcohol', name: 'twenty strong beers', open: openDrinks },
  { address: '/app/tools/blood-alcohol', name: 'my recent beers', open: openRecentBeers },
  { address: '/app/tools/unit-price', name: 'twenty compared prices', open: openComparedPrices },
  {
    address: '/app/tools/unit-price',
    name: 'choosing among many beers',
    open: openThen('Choisir dans ma collection'),
  },
  {
    address: '/app/tools/unit-price',
    name: 'the suggestions of the beer to choose',
    open: thenSearching(openThen('Choisir dans ma collection'), 'a'),
  },
  {
    address: '/app/tools/unit-price',
    name: 'a beer with a long name',
    open: openThen('Choisir dans ma collection', /^La Très Véritable/),
  },
  {
    address: '/app/friends/world',
    name: 'my rank in every statistic',
    open: openThen('Classer par : Bières'),
  },
  { address: '/app/profile', name: 'my level', open: openThen(/^Niveau \d/) },
  { address: '/app/profile', name: 'my formats', open: openThen(/formats$/) },
  { address: '/app/profile/favorites', name: 'a favorite', open: openThen(/^Favori 1/) },
  { address: '/app/scan', name: 'a new beer', open: scanNewBeer },
  { address: '/app/scan', name: 'the entry of a new beer', open: openLookAlikes(14) },
  {
    address: '/app/scan',
    name: 'a beer that looks like the new one',
    open: askAboutLookAlikes(1, 'C’est celle-ci ?'),
  },
  {
    address: '/app/scan',
    name: 'five beers that look like the new one',
    open: askAboutLookAlikes(5, 'C’est l’une d’elles ?'),
  },
  { address: '/app/scan', name: 'the entry of a can', open: openCanEntry },
  { address: '/app/extras', name: 'a can', open: openThen(/^La Très Véritable/) },
  {
    address: '/app/scan',
    name: 'a can without beer',
    open: scan(
      { outcome: 'notABeer', extra: extras[0]?.extra, owned: null },
      'Ceci n’est pas une bière',
    ),
  },
  {
    address: '/app/scan',
    name: 'a can already owned',
    open: scan(
      { outcome: 'notABeer', extra: extras[0]?.extra, owned: extras[0] },
      'Toujours pas une bière',
    ),
  },
  {
    address: '/app/scan',
    name: 'a beer already owned',
    open: scan({ outcome: 'alreadyOwned', beer: beers[0], format: 'can13' }),
  },
]

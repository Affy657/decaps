import { expect, type Page, type Route } from '@playwright/test'
import { SAMPLE_COLLECTION } from './sampleCollection'
import { scoresOf } from './scores'

const API_REQUEST = /^https?:\/\/[^/]+\/api\//
const PROFILE_REQUEST = /\/api\/me$/
const MEMBER_REQUEST = /\/api\/members\/Lucas$/
const FRIEND_REQUEST = /\/api\/members\/Manon$/
const MEMBER_SEARCH_REQUEST = /\/api\/members\?username=/
const MEMBER_COLLECTION_REQUEST = /\/api\/members\/(Lucas|Manon)\/collection$/
const MEMBER_EXTRAS_REQUEST = /\/api\/members\/Lucas\/extras$/
const OWN_ADDITIONS_REQUEST = /\/api\/me\/additions$/
const PUBLIC_PROFILE_REQUEST = /\/api\/profiles\/lucas$/i
const COLLECTION_REQUEST = /\/api\/me\/collection$/
const LEADERBOARD_REQUEST = /\/api\/me\/leaderboard$/
const WORLD_REQUEST = /\/api\/me\/leaderboard\/world\?by=\w+$/
const WORLD_RANKS_REQUEST = /\/api\/me\/leaderboard\/world\/ranks$/
const PEOPLE_REQUEST = /\/api\/me\/(following|followers)$/
const BLOCKED_REQUEST = /\/api\/me\/blocked-members$/
const FEED_REQUEST = /\/api\/me\/feed$/
const BEER_REQUEST = /\/api\/beers\/[^/]+$/
const STRIKES_REQUEST = /\/api\/me\/strikes$/
const BREWERY_REQUEST = /\/api\/breweries\/[^/]+$/
const BREWERIES_REQUEST = /\/api\/breweries$/
const OWN_SESSIONS_REQUEST = /\/api\/me\/sessions$/
const OWN_PASSKEYS_REQUEST = /\/api\/me\/passkeys$/
const EXTRAS_REQUEST = /\/api\/me\/extras$/
const WISHES_REQUEST = /\/api\/me\/wishes$/
const SERIES_REQUEST = /\/api\/series$/
const SENT_BEERS_REQUEST = /\/api\/me\/sent-beers$/
const NOTIFICATIONS_REQUEST = /\/api\/me\/notifications$/
const NEW_NOTIFICATIONS_REQUEST = /\/api\/me\/notifications\/new$/
const MUTED_NOTIFICATIONS_REQUEST = /\/api\/me\/notifications\/muted$/
const RECAP_REQUEST = /\/api\/me\/recap$/
const RECIPIENTS_REQUEST = /\/api\/me\/collection\/[^/]+\/recipients$/
const PUBLIC_BEER_REQUEST = /\/api\/beers\/[^/]+\/public$/
const OPENING_REQUEST = /\/api\/(me|me\/strikes|me\/notifications\/new|health\/ready)$/

export const PROFILE = {
  username: 'Adrien',
  badgeColor: 'green',
  photo: null,
  description: 'Les ambrées d’abord.',
  language: 'french',
  memberSince: '2026-12-24T12:00:00Z',
  additionsBlocked: false,
  additionsBlockedUntil: null,
  deletionAt: null,
  isAdmin: false,
  inWorldLeaderboard: true,
}

const PUBLIC_PROFILE = {
  username: 'Lucas',
  badgeColor: 'green',
  tier: 'emerald',
  beerCount: 41,
  formatCount: 52,
}
const LUCAS = {
  ...PUBLIC_PROFILE,
  photo: null,
  description: 'Si c’est belge, je prends.',
  favorites: [
    {
      beerId: 'trois-bobards',
      beerName: 'Trois Bobards',
      beerColor: 'blonde',
      format: 'bottle75',
      catalogPhoto: null,
    },
    {
      beerId: 'sornette',
      beerName: 'Sornette',
      beerColor: 'blonde',
      format: 'bottle25',
      catalogPhoto: null,
    },
  ],
  memberSince: '2026-10-12T12:00:00Z',
  followed: false,
  colors: [{ color: 'blonde', beerCount: 41 }],
  averageRating: 3.8,
  level: 21,
  commonBeerCount: 19,
  extraCount: 3,
}

const [DIVISIVE_BEER, ...OTHER_BEERS] = SAMPLE_COLLECTION.beers
const MANON = { ...LUCAS, username: 'Manon', description: '', followed: true }
const LUCAS_BEERS = [{ ...DIVISIVE_BEER, rating: 1 }, ...OTHER_BEERS]

const BREWERY = {
  id: 'factice',
  name: 'Brasserie de la Factice et des Fariboles réunies',
  country: 'be',
  city: 'Faussebourg-sur-Escaut',
  foundedIn: 1897,
  story: {
    french:
      'Trois sœurs ouvrent la brasserie dans une ancienne fabrique de décors de théâtre. Les cuves sont encore rangées derrière un rideau rouge.',
    english:
      'Three sisters open the brewery in a former factory of theater sets. The tanks still stand behind a red curtain.',
  },
  beers: [...SAMPLE_COLLECTION.beers.slice(0, 4).map(({ id }) => id), 'beer-of-a-friend'],
  logo: '/src/features/breweries/sample-logos/factice.webp',
}

export const EXTRAS = ['Original', 'Citron', 'Myrtille', 'Pastèque', 'Abricot'].map(
  (flavor, place) => ({
    extra: {
      id: `turbo-mouette-${place}`,
      name: `Turbo Mouette ${flavor}`,
      family: 'energyDrink',
      format: 'slimCan25',
      catalogPhoto: null,
      ownPhoto: null,
    },
    addedAt: `2026-12-${20 - place}T12:00:00Z`,
    rating: place === 4 ? null : place + 1,
    liked: place % 2 === 0,
  }),
)

export const seenByOthers = (extras: typeof EXTRAS) =>
  extras.map(({ liked: _liked, ...seen }) => seen)

export const SENT_BY = {
  username: 'Inès',
  badgeColor: 'red',
  tier: 'gold',
  photo: null,
  word: 'loved',
  rating: 4.5,
}

export const CATALOG_BEER = {
  id: 'beer-of-a-friend',
  name: 'Canular Cerise',
  brand: 'Canular',
  variant: 'Cerise',
  style: 'fruit',
  color: 'red',
  alcoholByVolume: 4.5,
  catalogPhoto: null,
  catalogPhotos: [],
  friends: [
    {
      username: 'Lucas',
      badgeColor: 'green',
      tier: 'emerald',
      photo: null,
      formats: ['bottle33'],
      rating: 4.5,
    },
    {
      username: 'Manon',
      badgeColor: 'amber',
      tier: null,
      photo: null,
      formats: ['can50'],
      rating: null,
    },
  ],
  totals: { memberCount: 48, ratingCount: 41, averageRating: 4.1, likeCount: 23 },
  isChecked: true,
  isToFind: false,
  tasteProfile: { members: 12, bitter: 1.4, sweet: 3.6, sour: 4.2, fruity: 4.8, roasted: null },
  info: {
    brewery: { id: BREWERY.id, name: BREWERY.name, country: BREWERY.country },
    story: {
      french:
        'Née d’un pari perdu, elle doit sa couleur à des cerises que personne n’a jamais vues.',
      english: 'Born from a lost bet, it owes its color to cherries that nobody has ever seen.',
    },
  },
  cheers: ['Lucas', 'Manon', 'Zoé'],
  sentBy: [SENT_BY],
  isWished: false,
  completedBy: ['Lucas', 'Manon'],
}

export const BEER_TO_FIND = {
  ...CATALOG_BEER,
  id: 'calembour',
  name: 'Calembour',
  brand: 'Calembour',
  variant: '',
  style: null,
  color: null,
  alcoholByVolume: null,
  friends: [],
  totals: { memberCount: 0, ratingCount: 0, averageRating: null, likeCount: 0 },
  isToFind: true,
  tasteProfile: null,
  info: { ...CATALOG_BEER.info, story: null },
  cheers: [],
  sentBy: [],
  completedBy: [],
}

const SENT_BEER = {
  id: CATALOG_BEER.id,
  name: CATALOG_BEER.name,
  color: CATALOG_BEER.color,
  format: 'bottle33',
  catalogPhoto: null,
}
const WISHED_BEER = { ...SENT_BEER, isToFind: false }
const WISHES = [
  WISHED_BEER,
  { ...WISHED_BEER, id: 'galejade', name: 'Galéjade', color: 'white', format: 'can50' },
  {
    ...WISHED_BEER,
    id: BEER_TO_FIND.id,
    name: BEER_TO_FIND.name,
    color: null,
    format: null,
    isToFind: true,
  },
]
const shownBeer = ({ id, name, color, formats }: (typeof SAMPLE_COLLECTION.beers)[number]) => ({
  ...WISHED_BEER,
  id,
  name,
  color,
  format: formats[0]?.format ?? null,
})
const SERIES = [
  {
    id: 'liars',
    category: 'theme',
    title: { french: 'Les bobards en bouteille', english: 'Tall tales in a bottle' },
    story: {
      french: 'Des bières qui racontent n’importe quoi, réunies dans la même caisse.',
      english: 'Beers that tell nothing but nonsense, gathered in the same crate.',
    },
    beers: [...SAMPLE_COLLECTION.beers.slice(0, 5).map(shownBeer), ...WISHES],
  },
  {
    id: 'full',
    category: 'brand',
    title: { french: 'La caisse du patron', english: 'The crate of the boss' },
    story: null,
    beers: SAMPLE_COLLECTION.beers.slice(5, 9).map(shownBeer),
  },
  {
    id: 'untouched',
    category: 'region',
    title: { french: 'Les introuvables', english: 'Nowhere to be found' },
    story: null,
    beers: WISHES,
  },
]
const brewed = (from: number, to: number) =>
  SAMPLE_COLLECTION.beers.slice(from, to).map(({ id }) => id)
const MAPPED_BREWERIES = [
  {
    id: 'factice',
    name: 'Brasserie de la Factice',
    country: 'be',
    city: 'Tournai',
    coordinates: { latitude: 50.61, longitude: 3.39 },
    beers: brewed(0, 3),
    logo: '/src/features/breweries/sample-logos/factice.webp',
  },
  {
    id: 'bobard',
    name: 'Brasserie du Bobard',
    country: 'fr',
    city: 'Lyon',
    coordinates: { latitude: 45.75, longitude: 4.85 },
    beers: brewed(3, 4),
    logo: null,
  },
  {
    id: 'mirage',
    name: 'Brasserie du Mirage',
    country: 'be',
    city: 'Liège',
    coordinates: { latitude: 50.63, longitude: 5.57 },
    beers: ['nowhere'],
    logo: '/src/features/breweries/sample-logos/pipeau.webp',
  },
  {
    id: 'songe',
    name: 'Brasserie du Songe',
    country: 'ie',
    city: null,
    coordinates: null,
    beers: ['elsewhere'],
    logo: null,
  },
]
const [LUCAS_WITH_BEER, MANON_WITH_BEER] = CATALOG_BEER.friends
const SENT_BEERS = {
  received: [{ sentBy: SENT_BY, beer: SENT_BEER }],
  tasted: [
    {
      ...LUCAS_WITH_BEER,
      beer: { ...SENT_BEER, id: 'la-factice-ambree', name: 'La Factice Ambrée', color: 'amber' },
      rating: 4,
      ownRating: 4.5,
    },
  ],
}
const RECIPIENTS = [
  { ...LUCAS_WITH_BEER, hasBeer: false, isSent: false },
  { ...SENT_BY, hasBeer: false, isSent: false },
  { ...MANON_WITH_BEER, hasBeer: true, isSent: false },
  { ...MANON_WITH_BEER, username: 'Théo', badgeColor: 'brown', hasBeer: false, isSent: true },
  { ...MANON_WITH_BEER, username: 'Hugo', badgeColor: 'black', hasBeer: false, isSent: false },
]

export const NOTIFICATION_KINDS = [
  'beerTasted',
  'beerReceived',
  'newFollower',
  'additionApproved',
  'cheerReceived',
  'photoApproved',
  'changeApproved',
]
const { word: _word, rating: _rating, ...INES } = SENT_BY
const { formats: _formats, rating: _lucasRating, ...LUCAS_SENDER } = CATALOG_BEER.friends[0]
const NOTIFICATIONS = NOTIFICATION_KINDS.map((kind, place) => ({
  id: `notification-${place}`,
  kind,
  sender: kind.endsWith('Approved') ? null : [LUCAS_SENDER, INES][place % 2],
  beer: kind === 'newFollower' ? null : SENT_BEER,
  receivedAt: `2026-12-${23 - place * 2}T12:00:00Z`,
  isNew: place < 3,
  earnedExperience: kind.endsWith('Approved') ? 5 : 0,
}))

const NOTHING_NEW = {
  notifications: [],
  earnedExperience: 0,
  progressBefore: SAMPLE_COLLECTION.progress,
  progress: SAMPLE_COLLECTION.progress,
}

const PUBLIC_BEER = {
  name: CATALOG_BEER.name,
  style: CATALOG_BEER.style,
  color: CATALOG_BEER.color,
  alcoholByVolume: CATALOG_BEER.alcoholByVolume,
  catalogPhoto: null,
  catalogPhotos: [],
  formats: ['bottle33', 'can50'],
  totals: CATALOG_BEER.totals,
  isToFind: false,
  tasteProfile: CATALOG_BEER.tasteProfile,
}
const PUBLIC_BEER_TO_FIND = {
  ...PUBLIC_BEER,
  name: BEER_TO_FIND.name,
  style: null,
  color: null,
  alcoholByVolume: null,
  formats: [],
  totals: BEER_TO_FIND.totals,
  isToFind: true,
  tasteProfile: null,
}
const isToFind = (route: Route) => route.request().url().includes(BEER_TO_FIND.id)

const STRIKE = {
  id: 'fake-beer',
  reason: 'fakeBeer',
  beerName: CATALOG_BEER.name,
  expiresAt: '2027-06-28T12:00:00Z',
  additionsBlockedUntil: '2027-01-27T12:00:00Z',
  suspends: false,
  rank: 2,
  isAcknowledged: false,
}

const MY_PLACE = 13
const BADGE_COLORS = ['green', 'amber', 'red', 'brown', 'blonde', 'black']
const TIERS = ['brewer', 'emerald', 'ruby', 'gold', 'silver', 'copper', null]
const PILES = Array.from({ length: 16 }, (_, place) => ({
  username: place === MY_PLACE ? 'Adrien' : `Membre${place}`,
  badgeColor: BADGE_COLORS[place % BADGE_COLORS.length],
  tier: TIERS[place % TIERS.length],
  photo: null,
  isYou: place === MY_PLACE,
  beerCount: 160 - place * 10,
  colors: [{ color: 'blonde', beerCount: 160 - place * 10 }],
  scores: scoresOf(160 - place * 10),
}))

const worldPlaceAt = (place: number) => ({
  ...PILES[place % MY_PLACE],
  username: place === 127 ? 'Adrien' : `Monde${place}`,
  isYou: place === 127,
  beerCount: 400 - place * 3,
  scores: scoresOf(400 - place * 3),
  place: place + 1,
  rank: place + 1,
})
const WORLD = [
  ...Array.from({ length: 100 }, (_, place) => worldPlaceAt(place)),
  ...[126, 127, 128].map(worldPlaceAt),
]

const OWN_ADDITION = {
  id: 'new-beer',
  kind: 'newBeer',
  status: 'toCheck',
  beerId: 'sornette',
  beerName: 'Sornette',
  addedAt: '2026-12-20T18:00:00Z',
}
const OWN_ADDITIONS = [
  OWN_ADDITION,
  { ...OWN_ADDITION, id: 'photo', kind: 'photo', status: 'approved' },
]
const FOLLOWERS = [
  {
    username: 'Lucie',
    badgeColor: 'brown',
    tier: 'ruby',
    photo: null,
    beerCount: 22,
    followed: false,
  },
  { username: 'Hugo', badgeColor: 'black', tier: null, photo: null, beerCount: 5, followed: true },
]

const OWN_SESSIONS = [
  { system: 'iphone', browser: 'safari' },
  { system: 'android', browser: 'samsungInternet' },
  { system: 'macOrIpad', browser: 'safari' },
  { system: 'ipad', browser: null },
  { system: 'windows', browser: 'firefox' },
  { system: 'android', browser: 'chrome' },
  { system: 'chromeOs', browser: 'chrome' },
  { system: 'linux', browser: 'opera' },
  { system: 'iphone', browser: null },
  { system: null, browser: null },
].map(({ system, browser }, place) => ({
  id: `session-${place}`,
  system,
  browser,
  openedAt: `2026-12-${20 - place}T12:00:00Z`,
  lastUsedOn: system === null ? null : `2026-12-${24 - place}`,
  isCurrent: place === 0,
}))

const OWN_PASSKEYS = [
  { manager: 'iCloudKeychain', system: 'iphone', browser: 'safari' },
  { manager: 'googlePasswordManager', system: 'android', browser: 'chrome' },
  { manager: null, system: 'android', browser: 'samsungInternet' },
].map(({ manager, system, browser }, place) => ({
  manager,
  system,
  browser,
  id: `passkey-${place}`,
  credential: `passkey-${place}`,
  createdAt: `2026-12-${20 - place}T12:00:00Z`,
  lastUsedOn: manager === null ? null : `2026-12-${24 - place}`,
}))

const LONGEST_USERNAME = 'Maximilienne-Mirabel'
const CHEERS = [
  { yours: true, others: ['Manon', 'Zoé'] },
  { yours: false, others: [] },
  { yours: false, others: [LONGEST_USERNAME, 'Zoé', 'Hugo'] },
  { yours: true, others: [] },
]
const FEED = SAMPLE_COLLECTION.beers.slice(0, CHEERS.length).map((beer, place) => ({
  username: 'Lucas',
  badgeColor: 'green',
  tier: 'emerald',
  memberPhoto: null,
  beerId: beer.id,
  beerName: beer.name,
  beerColor: beer.color,
  format: beer.formats[0]?.format,
  catalogPhoto: null,
  rating: beer.rating,
  addedAt: '2026-12-24T12:00:00Z',
  discovered: place === 0,
  cheers: CHEERS[place],
}))

export async function answerCollection(page: Page): Promise<void> {
  await page.route(COLLECTION_REQUEST, (route) => route.fulfill({ json: SAMPLE_COLLECTION }))
}

export async function answerMember(page: Page): Promise<void> {
  await page.route(API_REQUEST, (route) => route.fulfill({ status: 204 }))
  await page.route(PROFILE_REQUEST, (route) => route.fulfill({ json: PROFILE }))
  await page.route(MEMBER_REQUEST, (route) => route.fulfill({ json: LUCAS }))
  await page.route(FRIEND_REQUEST, (route) => route.fulfill({ json: MANON }))
  await page.route(MEMBER_SEARCH_REQUEST, (route) => route.fulfill({ json: FOLLOWERS }))
  await page.route(OWN_ADDITIONS_REQUEST, (route) => route.fulfill({ json: OWN_ADDITIONS }))
  await page.route(MEMBER_COLLECTION_REQUEST, (route) => route.fulfill({ json: LUCAS_BEERS }))
  await page.route(MEMBER_EXTRAS_REQUEST, (route) =>
    route.fulfill({ json: seenByOthers(EXTRAS.slice(0, LUCAS.extraCount)) }),
  )
  await page.route(BEER_REQUEST, (route) =>
    route.fulfill({ json: isToFind(route) ? BEER_TO_FIND : CATALOG_BEER }),
  )
  await page.route(BREWERIES_REQUEST, (route) => route.fulfill({ json: MAPPED_BREWERIES }))
  await page.route(BREWERY_REQUEST, (route) => route.fulfill({ json: BREWERY }))
  await page.route(LEADERBOARD_REQUEST, (route) => route.fulfill({ json: PILES }))
  await page.route(FEED_REQUEST, (route) => route.fulfill({ json: FEED }))
  await page.route(WORLD_REQUEST, (route) => route.fulfill({ json: WORLD }))
  await page.route(WORLD_RANKS_REQUEST, (route) => route.fulfill({ json: scoresOf(128) }))
  await page.route(PEOPLE_REQUEST, (route) => route.fulfill({ json: FOLLOWERS }))
  await page.route(BLOCKED_REQUEST, (route) => route.fulfill({ json: FOLLOWERS }))
  await page.route(OWN_SESSIONS_REQUEST, (route) => route.fulfill({ json: OWN_SESSIONS }))
  await page.route(OWN_PASSKEYS_REQUEST, (route) => route.fulfill({ json: OWN_PASSKEYS }))
  await page.route(EXTRAS_REQUEST, (route) => route.fulfill({ json: EXTRAS }))
  await page.route(WISHES_REQUEST, (route) => route.fulfill({ json: WISHES }))
  await page.route(SERIES_REQUEST, (route) => route.fulfill({ json: SERIES }))
  await page.route(SENT_BEERS_REQUEST, (route) => route.fulfill({ json: SENT_BEERS }))
  await page.route(NOTIFICATIONS_REQUEST, (route) => route.fulfill({ json: NOTIFICATIONS }))
  await page.route(MUTED_NOTIFICATIONS_REQUEST, (route) =>
    route.request().method() === 'PUT'
      ? route.fulfill({ status: 204 })
      : route.fulfill({ json: { kinds: ['cheerReceived'] } }),
  )
  await page.route(NEW_NOTIFICATIONS_REQUEST, (route) => route.fulfill({ json: { count: 3 } }))
  await page.route(RECAP_REQUEST, (route) => route.fulfill({ json: NOTHING_NEW }))
  await page.route(RECIPIENTS_REQUEST, (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({ status: 204 })
      : route.fulfill({ json: RECIPIENTS }),
  )
  await answerCollection(page)
}

export async function openSendingSheet(page: Page, address: string) {
  await openAsMember(page, address)
  await page.getByRole('button', { name: 'Envoyer à un ami' }).click()
  await page.getByRole('button', { name: 'Lucas' }).click()
}

export async function openDisconnection(page: Page, address: string) {
  await openAsMember(page, address)
  await page.getByRole('button', { name: 'Déconnecter Android, Samsung Internet' }).click()
}

export async function openPasskeyDeletion(page: Page, address: string) {
  await openAsMember(page, address)
  await page.getByRole('button', { name: 'Supprimer Gestionnaire de mots de passe Google' }).click()
}

const giveFingerprintReader = (page: Page) =>
  page.addInitScript(() => {
    Object.assign(window, {
      PublicKeyCredential: {
        isUserVerifyingPlatformAuthenticatorAvailable: () => Promise.resolve(true),
      },
    })
  })

export const keepOnPhone = (page: Page, name: string, value: string) =>
  page.addInitScript(([key = '', kept = '']) => localStorage.setItem(key, kept), [name, value])

export async function openWithKnownPasskey(page: Page, address: string) {
  await giveFingerprintReader(page)
  await keepOnPhone(page, 'passkey', 'passkey-0')
  await openAsVisitor(page, address)
  await expect(page.getByRole('button', { name: 'Utiliser ma passkey' })).toBeVisible()
}

export const turnWelcomeTourTo =
  (title: string) =>
  async (page: Page, address: string): Promise<void> => {
    await keepOnPhone(page, 'welcome-tour', 'due')
    await openAsMember(page, address)
    const heading = page.getByRole('heading', { name: title })
    await expect(page.getByRole('button', { name: 'Passer' })).toBeVisible()
    while (!(await heading.isVisible())) {
      await page.getByRole('button', { name: 'Suivant' }).click()
    }
  }

export async function openWithNothingNew(page: Page, address: string) {
  await answerMember(page)
  await page.route(STRIKES_REQUEST, (route) => route.fulfill({ json: [] }))
  await page.route(NEW_NOTIFICATIONS_REQUEST, (route) => route.fulfill({ json: { count: 0 } }))
  await page.goto(address)
}

export async function openPasskeyOffer(page: Page, address: string) {
  await giveFingerprintReader(page)
  await keepOnPhone(page, 'passkey-offer', 'due')
  await openWithNothingNew(page, address)
  await expect(page.getByRole('dialog', { name: 'Te connecter sans code ?' })).toBeVisible()
}

export async function openDisconnectionOfOthers(page: Page, address: string) {
  await openAsMember(page, address)
  await page.getByRole('button', { name: 'Déconnecter tous les autres' }).click()
}

export async function openTasteSheet(page: Page, address: string) {
  await openAsMember(page, address)
  await page.getByRole('button', { name: 'Noter le goût' }).click()
  await page.getByRole('radio', { name: '4 sur 5' }).first().check()
}

export async function openSeveralChanges(page: Page, address: string) {
  await openAsMember(page, address)
  for (const wrong of ['Nom', 'Couleur', 'Style', 'Degré']) {
    await page.getByRole('button', { name: wrong, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Envoyer' }).click()
}

export async function openAbuseWarning(page: Page, address: string) {
  await openAsMember(page, address)
  await page.getByRole('button', { name: 'Degré', exact: true }).click()
  await page.getByLabel('Le bon degré').fill('5,5')
  await page.getByRole('button', { name: 'Envoyer' }).click()
  await page.getByRole('dialog', { name: 'Tout est juste ?' }).waitFor()
}

export async function openWithStrike(page: Page, address: string): Promise<void> {
  await answerMember(page)
  await page.route(STRIKES_REQUEST, (route) => route.fulfill({ json: [STRIKE] }))
  await page.goto(address)
  await page.getByRole('dialog', { name: 'Tu as reçu un 2e blâme' }).waitFor()
}

export async function openSuspended(page: Page, address: string): Promise<void> {
  await answerMember(page)
  await page.route(PROFILE_REQUEST, (route) =>
    route.fulfill({ json: { ...PROFILE, deletionAt: '2027-01-27T12:00:00Z' } }),
  )
  await page.route(STRIKES_REQUEST, (route) =>
    route.fulfill({ json: [{ ...STRIKE, additionsBlockedUntil: null, suspends: true, rank: 3 }] }),
  )
  await page.goto(address)
  await page.getByText(/^Faux ajout/).waitFor()
}

export async function openAsMember(page: Page, address: string): Promise<void> {
  await answerMember(page)
  await page.goto(address)
}

export async function openWhileWaiting(
  page: Page,
  address: string,
  { known = OPENING_REQUEST, answerAll = answerMember } = {},
): Promise<() => void> {
  await answerAll(page)
  const waiting: (() => void)[] = []
  const answered = new Promise<void>((resolve) => {
    waiting.push(resolve)
  })
  await page.route(API_REQUEST, async (route) => {
    if (![OPENING_REQUEST, known].some((request) => request.test(route.request().url())))
      await answered
    await route.fallback()
  })
  await page.goto(address)
  return () => waiting.forEach((answer) => answer())
}

export async function openFormats(page: Page, address: string, container: string): Promise<void> {
  await answerMember(page)
  const beers = SAMPLE_COLLECTION.beers.map((beer) => ({
    ...beer,
    formats: beer.formats.map((format) => ({ ...format, correctableCode: '02000000000015' })),
  }))
  await page.route(COLLECTION_REQUEST, (route) =>
    route.fulfill({ json: { ...SAMPLE_COLLECTION, beers } }),
  )
  await page.goto(address)
  await page.getByRole('radio', { name: container }).check()
  const others = page.getByRole('button', { name: /autres volumes/ })
  if (await others.isVisible()) await others.click()
}

type OpenScreen = (page: Page, address: string) => Promise<void>

export const thenTouching =
  (open: OpenScreen) =>
  (...names: readonly (string | RegExp)[]): OpenScreen =>
  async (page, address) => {
    await open(page, address)
    for (const name of names) await page.getByRole('button', { name }).first().click()
  }

export const thenSearching =
  (open: OpenScreen, typed?: string): OpenScreen =>
  async (page, address) => {
    await open(page, address)
    const search = page.getByRole('searchbox')
    await search.click()
    if (typed !== undefined) await search.fill(typed)
    await page.getByRole('list', { name: 'Suggestions' }).waitFor()
  }

export async function openMyLevel(page: Page, address: string): Promise<void> {
  await openAsMember(page, address)
  await page.getByRole('button', { name: /^Niveau \d/ }).click()
}

export async function openFavoriteFormats(page: Page, address: string): Promise<void> {
  await openAsMember(page, address)
  await page.getByRole('button', { name: /^Favori 2, La Factice Ambrée/ }).click()
}

export async function answerVisitor(page: Page): Promise<void> {
  await page.route(API_REQUEST, (route) => route.fulfill({ status: 401, json: {} }))
  await page.route(PUBLIC_PROFILE_REQUEST, (route) => route.fulfill({ json: PUBLIC_PROFILE }))
  await page.route(PUBLIC_BEER_REQUEST, (route) =>
    route.fulfill({ json: isToFind(route) ? PUBLIC_BEER_TO_FIND : PUBLIC_BEER }),
  )
}

export async function openAsVisitor(page: Page, address: string): Promise<void> {
  await answerVisitor(page)
  await page.goto(address)
}

export async function openWithoutServer(page: Page, address: string): Promise<void> {
  await page.route(API_REQUEST, (route) => route.abort())
  await page.goto(address)
}

export async function withoutNetwork(page: Page): Promise<void> {
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { value: false }))
}

export async function openWithoutNetwork(page: Page, address: string): Promise<void> {
  await withoutNetwork(page)
  await page.goto(address)
}

export async function openFromMemory(page: Page, address: string): Promise<void> {
  await openAsMember(page, address)
  await page.getByRole('heading', { name: '19 bières' }).waitFor()
  await openWithoutNetwork(page, address)
  await page.getByText(/^De mémoire/).waitFor()
}

export async function startSigningIn(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const now = Date.now()
    localStorage.setItem(
      'pending-code',
      JSON.stringify({ email: 'prenom@exemple.fr', sentAt: now }),
    )
    localStorage.setItem('sign-up', String(now))
  })
}

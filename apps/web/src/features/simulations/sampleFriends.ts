import type {
  FriendBeer,
  FriendWithBeer,
  MemberBeer,
  MemberProfile,
  MemberSummary,
  Pile,
  PublicBeer,
  Recipient,
  Scores,
  SentBeers,
  SentBy,
  Tier,
  WorldPlace,
  WorldRanks,
} from '@/shared/api/client'
import { daysFromNow } from './daysFromNow'
import { BEER_TO_FIND, CATALOG_BEER, COLLECTION, INES, LONG_USERNAME } from './sampleBeers'

const CROWD = 24
const BADGE_COLORS = ['green', 'amber', 'red', 'brown', 'blonde', 'black'] as const
const TIERS: readonly (Tier | null)[] = ['brewer', 'emerald', 'ruby', 'gold', 'silver', null]

const lookOf = (place: number) => ({
  badgeColor: BADGE_COLORS[place % BADGE_COLORS.length] ?? 'green',
  tier: TIERS[place % TIERS.length] ?? null,
  photo: null,
})

const scoresOf = (beers: number, place: number): Scores => ({
  beers,
  formats: beers + ((place * 7) % 23),
  level: Math.ceil(beers / 6),
  series: place % 4,
  breweries: Math.ceil(beers / 2),
  countries: Math.ceil(beers / 9),
  styles: Math.ceil(beers / 5),
  discoveries: (place * 5) % 9,
})

const pileOf = (username: string, place: number, beerCount: number): Pile => ({
  username,
  ...lookOf(place),
  isYou: false,
  beerCount,
  colors: [{ color: 'blonde', beerCount }],
  scores: scoresOf(beerCount, place),
})

export const myPile = (username: string): Pile => ({ ...pileOf(username, 5, 7), isYou: true })

export const PODIUM_FRIENDS: Pile[] = [pileOf('Lucas', 1, 41), pileOf('Inès', 3, 19)]

export const CROWD_OF_FRIENDS: Pile[] = Array.from({ length: CROWD }, (_, place) =>
  pileOf(
    place % 4 === 0 ? `${LONG_USERNAME.slice(0, 17)}${place}` : `Ami${place}`,
    place,
    400 - place * 15,
  ),
)

const FIRST_OF_THE_WORLD = 100
const MOST_BEERS = 412

const sameInEveryStatistic = (score: number): Scores => ({
  beers: score,
  formats: score,
  level: score,
  series: score,
  breweries: score,
  countries: score,
  styles: score,
  discoveries: score,
})

export const MY_WORLD_RANKS: WorldRanks = {
  beers: 128,
  formats: 117,
  level: 121,
  series: null,
  breweries: 96,
  countries: 12_345,
  styles: 101,
  discoveries: 1,
}

const worldPlaceOf = (place: number): WorldPlace => {
  const beerCount = Math.max(1, MOST_BEERS - place * 3)
  return {
    ...pileOf(
      place % 9 === 0 ? `${LONG_USERNAME.slice(0, 16)}${place}` : `Membre${place}`,
      place,
      beerCount,
    ),
    colors: [
      { color: 'blonde', beerCount: Math.ceil(beerCount / 2) },
      { color: 'amber', beerCount: Math.floor(beerCount / 2) },
    ],
    scores: sameInEveryStatistic(beerCount),
    place,
    rank: place,
  }
}

export const WORLD: WorldPlace[] = Array.from({ length: FIRST_OF_THE_WORLD }, (_, place) =>
  worldPlaceOf(place + 1),
)

export const worldAround = (username: string, mine: number): WorldPlace[] => [
  ...WORLD.filter(({ place }) => place < mine - 1),
  ...[mine - 1, mine, mine + 1]
    .filter((place) => place > 0)
    .map((place) =>
      place === mine
        ? Object.assign(worldPlaceOf(place), { username, isYou: true })
        : worldPlaceOf(place),
    ),
  ...WORLD.filter(({ place }) => place > mine + 1),
]

const summaryOf = ({
  isYou: _isYou,
  colors: _colors,
  scores: _scores,
  ...member
}: Pile): MemberSummary => ({
  ...member,
  followed: true,
})

export const FOLLOWED = PODIUM_FRIENDS.map(summaryOf)
export const FOLLOWERS = CROWD_OF_FRIENDS.slice(0, 3).map((pile) =>
  Object.assign(summaryOf(pile), { followed: false }),
)

export const CROWD_FOLLOWED = CROWD_OF_FRIENDS.map(summaryOf)

const blocked = (member: MemberSummary): MemberSummary => ({ ...member, followed: false })

export const BLOCKED = FOLLOWED.map(blocked)
export const CROWD_BLOCKED = CROWD_FOLLOWED.map(blocked)

const badgeOf = ({ username, badgeColor, tier, photo }: Pile) => ({
  username,
  badgeColor,
  tier,
  photo,
})

export const CROWD_WITH_BEER = CROWD_OF_FRIENDS.map((pile, place): FriendWithBeer =>
  Object.assign(badgeOf(pile), {
    formats: ['bottle33' as const],
    rating: place % 3 === 0 ? null : 4.5,
  }),
)

export const CROWD_OF_SENDERS = CROWD_OF_FRIENDS.slice(0, 8).map((pile): SentBy =>
  Object.assign(badgeOf(pile), { word: INES.word, rating: INES.rating }),
)

export const CROWD_OF_RECIPIENTS = CROWD_OF_FRIENDS.map((pile, place): Recipient =>
  Object.assign(badgeOf(pile), { hasBeer: place % 5 === 0, isSent: false }),
)

export const LUCAS: MemberProfile = {
  username: 'Lucas',
  badgeColor: 'green',
  tier: 'emerald',
  photo: null,
  description: 'Si c’est belge, je prends.',
  memberSince: daysFromNow(-70),
  followed: true,
  favorites: [
    {
      beerId: 'songe-creux',
      beerName: 'Songe Creux',
      beerColor: 'black',
      format: 'can33',
      catalogPhoto: null,
    },
  ],
  beerCount: 41,
  colors: [
    { color: 'blonde', beerCount: 30 },
    { color: 'black', beerCount: 11 },
  ],
  formatCount: 52,
  averageRating: 3.8,
  level: 21,
  commonBeerCount: 7,
  extraCount: 3,
}

export const NEW_MEMBER: MemberProfile = {
  ...LUCAS,
  username: 'Zoé',
  badgeColor: 'red',
  tier: null,
  description: '',
  memberSince: daysFromNow(0),
  followed: false,
  favorites: [],
  beerCount: 0,
  colors: [],
  formatCount: 0,
  averageRating: null,
  level: 1,
  commonBeerCount: 0,
  extraCount: 0,
}

export const GREAT_COLLECTOR: MemberProfile = {
  ...LUCAS,
  username: LONG_USERNAME,
  tier: 'brewer',
  description: 'Je goûte tout ce qui passe, surtout les brunes très fortes et les blanches d’été.',
  favorites: COLLECTION.beers.slice(0, 4).map(({ id, name, color, formats }) => ({
    beerId: id,
    beerName: name,
    beerColor: color,
    format: formats[0]?.format ?? 'bottle33',
    catalogPhoto: null,
  })),
  beerCount: 1244,
  colors: [
    { color: 'blonde', beerCount: 602 },
    { color: 'amber', beerCount: 301 },
    { color: 'brown', beerCount: 148 },
    { color: 'white', beerCount: 97 },
    { color: 'red', beerCount: 55 },
    { color: 'black', beerCount: 38 },
    { color: null, beerCount: 3 },
  ],
  formatCount: 1893,
  averageRating: 4.5,
  level: 143,
  commonBeerCount: 318,
  extraCount: 1204,
}

export const LUCAS_BEERS: MemberBeer[] = COLLECTION.beers.map(
  (
    { id, name, style, color, alcoholByVolume, addedAt, catalogPhoto, catalogPhotos, formats },
    place,
  ) => ({
    id,
    name,
    style,
    color,
    alcoholByVolume,
    addedAt,
    rating: 1 + (place % 5),
    catalogPhoto,
    catalogPhotos,
    formats: formats.map(({ format, volumeCentiliters, addedAt: formatAddedAt }) => ({
      format,
      volumeCentiliters,
      addedAt: formatAddedAt,
    })),
  }),
)

const CHEERS = [
  { yours: false, others: [] },
  { yours: true, others: ['Inès'] },
  { yours: false, others: [LONG_USERNAME, 'Inès', 'Zoé'] },
]

export const FEED: FriendBeer[] = COLLECTION.beers
  .slice(0, 6)
  .map(({ id, name, color, rating, formats }, place) => ({
    username: place < 4 ? 'Lucas' : LONG_USERNAME,
    badgeColor: place < 4 ? 'green' : 'amber',
    tier: place < 4 ? 'emerald' : null,
    memberPhoto: null,
    beerId: id,
    beerName: name,
    beerColor: color,
    format: formats[0]?.format ?? 'bottle33',
    catalogPhoto: null,
    rating,
    addedAt: daysFromNow(-place),
    discovered: place === 1,
    cheers: CHEERS[place % CHEERS.length] ?? { yours: false, others: [] },
  }))

const SENT_BEER = {
  id: CATALOG_BEER.id,
  name: CATALOG_BEER.name,
  color: CATALOG_BEER.color,
  format: 'bottle33',
  catalogPhoto: null,
} as const

const hideInFeed = (beer: FriendBeer): FriendBeer => ({
  ...beer,
  beerName: null,
  beerColor: null,
  discovered: true,
})

const hideInCollection = (beer: MemberBeer): MemberBeer => ({
  ...beer,
  name: null,
  style: null,
  color: null,
  alcoholByVolume: null,
})

export const UNCHECKED_FEED: FriendBeer[] = FEED.map((beer, place) =>
  place === 1 || beer.username === LONG_USERNAME ? hideInFeed(beer) : beer,
)

export const UNCHECKED_BEERS: MemberBeer[] = LUCAS_BEERS.map((beer, place) =>
  place < 2 ? hideInCollection(beer) : beer,
)

export const NOTHING_SENT: SentBeers = { received: [], tasted: [] }

export const RECEIVED: SentBeers = {
  received: [
    { sentBy: INES, beer: SENT_BEER },
    {
      sentBy: { ...INES, username: LONG_USERNAME, word: 'lookAtTheLabel', rating: null },
      beer: { ...SENT_BEER, id: 'canular-cerise', name: 'Canular Cerise', color: 'red' },
    },
  ],
  tasted: [],
}

export const TASTED: SentBeers = {
  received: [],
  tasted: [
    {
      username: 'Lucas',
      badgeColor: 'green',
      tier: 'emerald',
      photo: null,
      beer: {
        ...SENT_BEER,
        id: 'songe-creux',
        name: 'Songe Creux',
        color: 'black',
        format: 'can33',
      },
      rating: 4,
      ownRating: 5,
    },
  ],
}

export const RECIPIENTS: Recipient[] = [
  { ...lookOf(1), username: 'Lucas', hasBeer: false, isSent: false },
  { ...lookOf(3), username: 'Inès', hasBeer: true, isSent: false },
  { ...lookOf(0), username: LONG_USERNAME, hasBeer: false, isSent: true },
]

export const PUBLIC_BEER: PublicBeer = {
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

export const PUBLIC_BEER_TO_FIND: PublicBeer = {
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

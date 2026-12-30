import { sentByWith } from '@/features/collection/testBeers'
import { ownedExtra } from '@/features/extras/testExtras'
import type {
  FriendBeer,
  MemberBeer,
  MemberExtra,
  MemberProfile,
  MemberSummary,
  Pile,
  ReceivedBeer,
  Scores,
  SentBeers,
  TastedBeer,
} from '@/shared/api/client'

export function friendBeerWith(facts: Partial<FriendBeer> = {}): FriendBeer {
  return {
    username: 'Inès',
    badgeColor: 'red',
    tier: null,
    memberPhoto: null,
    beerId: crypto.randomUUID(),
    beerName: 'La Factice Blonde',
    beerColor: 'blonde',
    format: 'can50',
    catalogPhoto: null,
    rating: null,
    addedAt: '2026-12-24T12:00:00',
    discovered: false,
    cheers: { yours: false, others: [] },
    ...facts,
  }
}

export function memberWith(facts: Partial<MemberSummary> = {}): MemberSummary {
  return {
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    photo: null,
    beerCount: 41,
    followed: true,
    ...facts,
  }
}

export function scoresWith(facts: Partial<Scores> = {}): Scores {
  return {
    beers: 3,
    formats: 0,
    level: 0,
    series: 0,
    breweries: 0,
    countries: 0,
    styles: 0,
    discoveries: 0,
    ...facts,
  }
}

type PileFacts = Partial<Omit<Pile, 'scores'>> & { readonly scores?: Partial<Scores> }

export function pileWith({ scores, ...facts }: PileFacts = {}): Pile {
  const beerCount = facts.beerCount ?? 3
  return {
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    photo: null,
    isYou: false,
    beerCount,
    colors: [{ color: 'blonde', beerCount }],
    scores: scoresWith({ beers: beerCount, ...scores }),
    ...facts,
  }
}

export function profileWith(facts: Partial<MemberProfile> = {}): MemberProfile {
  return {
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    photo: null,
    description: '',
    memberSince: '2026-10-12T12:00:00Z',
    followed: false,
    favorites: [],
    beerCount: 3,
    colors: [
      { color: 'blonde', beerCount: 2 },
      { color: 'black', beerCount: 1 },
    ],
    formatCount: 4,
    averageRating: 3.8,
    level: 2,
    commonBeerCount: 1,
    extraCount: 3,
    ...facts,
  }
}

export function memberBeerWith(facts: Partial<MemberBeer> = {}): MemberBeer {
  return {
    id: 'postiche',
    name: 'Postiche',
    style: 'lager',
    color: 'blonde',
    alcoholByVolume: 5,
    addedAt: '2026-12-01T20:00:00Z',
    rating: null,
    catalogPhoto: null,
    catalogPhotos: [],
    formats: [{ format: 'bottle33', volumeCentiliters: 33, addedAt: '2026-12-01T20:00:00Z' }],
    ...facts,
  }
}

export function memberExtraWith(name: string, rating: number | null): MemberExtra {
  const { extra, addedAt } = ownedExtra(name)
  return { extra, addedAt, rating }
}

const SENT_BEER = {
  id: 'canular-cerise',
  name: 'Canular Cerise',
  color: 'red',
  format: 'bottle33',
  catalogPhoto: null,
} as const

export function receivedBeerWith(facts: Partial<ReceivedBeer> = {}): ReceivedBeer {
  return { sentBy: sentByWith(), beer: SENT_BEER, ...facts }
}

export function tastedBeerWith(facts: Partial<TastedBeer> = {}): TastedBeer {
  return {
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    photo: null,
    beer: SENT_BEER,
    rating: 4,
    ownRating: 4.5,
    ...facts,
  }
}

export const sentBeersWith = (facts: Partial<SentBeers> = {}): SentBeers => ({
  received: [],
  tasted: [],
  ...facts,
})

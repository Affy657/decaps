import type {
  CatalogBeer,
  CollectionAnswer,
  ExperienceGains,
  FriendWithBeer,
  OwnedBeer,
  Recipient,
  SentBy,
  TierStep,
} from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { UNKNOWN_TASTE } from '@/shared/domain/taste'
import { toCollectedBeer, type CollectedBeer, type CollectedFormat } from './collectedBeer'

export const EXPERIENCE_GAINS: ExperienceGains = {
  newBeer: 10,
  newFormat: 5,
  newColor: 10,
  newStyle: 10,
  newBrand: 5,
  discoveredBeer: 20,
  newCode: 5,
  beerPhoto: 5,
  correction: 5,
}

const TIERS: TierStep[] = [
  { tier: 'copper', level: 3, remainingExperience: 0 },
  { tier: 'silver', level: 6, remainingExperience: 20 },
  { tier: 'gold', level: 10, remainingExperience: 430 },
  { tier: 'ruby', level: 15, remainingExperience: 1080 },
  { tier: 'emerald', level: 20, remainingExperience: 1980 },
  { tier: 'brewer', level: 30, remainingExperience: 4530 },
]

export function ownedBeer(changes: Partial<OwnedBeer> = {}): OwnedBeer {
  return {
    id: 'postiche',
    name: 'Postiche',
    brand: 'Postiche',
    variant: '',
    catalogPhoto: null,
    catalogPhotos: [],
    ownPhotos: [],
    missingPhotos: [],
    awaitedFields: [],
    color: 'blonde',
    style: 'lager',
    alcoholByVolume: 5,
    addedAt: '2026-12-01T20:00:00Z',
    rating: null,
    liked: false,
    taste: UNKNOWN_TASTE,
    formats: [
      {
        format: 'bottle33',
        volumeCentiliters: 33,
        addedAt: '2026-12-01T20:00:00Z',
        correctableCode: null,
      },
    ],
    favoriteFormat: null,
    knownFormats: (changes.formats ?? [{ format: 'bottle33' }]).map(({ format }) => format),
    ...changes,
  }
}

export function friendWithBeer(facts: Partial<FriendWithBeer> = {}): FriendWithBeer {
  return {
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    photo: null,
    formats: ['bottle33'],
    rating: null,
    ...facts,
  }
}

export function recipientWith(facts: Partial<Recipient> = {}): Recipient {
  return {
    username: 'Lucas',
    badgeColor: 'green',
    tier: null,
    photo: null,
    hasBeer: false,
    isSent: false,
    ...facts,
  }
}

export function sentByWith(facts: Partial<SentBy> = {}): SentBy {
  return {
    username: 'Inès',
    badgeColor: 'red',
    tier: 'gold',
    photo: null,
    word: 'loved',
    rating: 4.5,
    ...facts,
  }
}

export function catalogBeerWith(facts: Partial<CatalogBeer> = {}): CatalogBeer {
  return {
    id: 'pipeau',
    name: 'Pipeau',
    brand: 'Pipeau',
    variant: '',
    style: null,
    color: 'amber',
    alcoholByVolume: 7.8,
    catalogPhoto: null,
    catalogPhotos: [],
    friends: [],
    totals: { memberCount: 0, ratingCount: 0, averageRating: null, likeCount: null },
    isChecked: true,
    isToFind: false,
    tasteProfile: null,
    sentBy: [],
    isWished: false,
    completedBy: [],
    info: null,
    cheers: [],
    ...facts,
  }
}

export function collectionOf(...beers: readonly OwnedBeer[]): CollectionAnswer {
  return {
    beers: [...beers],
    favorites: [],
    progress: {
      experience: 120,
      level: 5,
      levelProgress: 0.6,
      remainingExperience: 20,
      tier: 'copper',
    },
    tiers: TIERS,
    firstTimes: { colors: ['blonde', 'amber'], styles: ['lager', 'stout'], brandCount: 3 },
    experienceGains: EXPERIENCE_GAINS,
  }
}

export function beerWith(changes: Partial<CollectedBeer> = {}): CollectedBeer {
  const beer = { ...toCollectedBeer(ownedBeer()), ...changes }
  const [first] = beer.formats
    .map(({ addedAt }) => addedAt)
    .toSorted((one, other) => one.localeCompare(other))
  return { ...beer, addedAt: changes.addedAt ?? first ?? beer.addedAt }
}

export function formatWith(format: BeerFormat, day = '01'): CollectedFormat {
  return { format, addedAt: `2026-12-${day}T20:00:00Z`, correctableCode: null }
}

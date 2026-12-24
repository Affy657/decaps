import type { CollectionAnswer, OwnedBeer } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { toCollectedBeer, type CollectedBeer, type CollectedFormat } from './collectedBeer'

export function ownedBeer(changes: Partial<OwnedBeer> = {}): OwnedBeer {
  return {
    id: 'postiche',
    name: 'Postiche',
    brand: 'Postiche',
    variant: '',
    photo: null,
    catalogPhoto: null,
    color: 'blonde',
    style: 'lager',
    alcoholByVolume: 5,
    addedAt: '2026-12-01T20:00:00Z',
    rating: null,
    liked: false,
    formats: [{ format: 'bottle33', volumeCentiliters: 33, addedAt: '2026-12-01T20:00:00Z' }],
    ...changes,
  }
}

export function collectionOf(...beers: readonly OwnedBeer[]): CollectionAnswer {
  return {
    beers: [...beers],
    favorites: [],
    progress: { experience: 120, level: 5, levelProgress: 0.6, remainingExperience: 20 },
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
  return { format, addedAt: `2026-12-${day}T20:00:00Z` }
}

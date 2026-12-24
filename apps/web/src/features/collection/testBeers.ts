import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import type { CollectedBeer, CollectedFormat } from './collectedBeer'

export function beerWith(changes: Partial<CollectedBeer> = {}): CollectedBeer {
  return {
    id: 'postiche',
    name: 'Postiche',
    color: 'blonde',
    style: 'lager',
    alcoholByVolume: 5,
    rating: null,
    liked: false,
    formats: [{ format: 'bottle33', volumeCentiliters: 33, scannedAt: '2026-12-01T20:00:00Z' }],
    ...changes,
  }
}

export function formatWith(format: BeerFormat, day = '01'): CollectedFormat {
  return {
    format,
    volumeCentiliters: volumeOf(format),
    scannedAt: `2026-12-${day}T20:00:00Z`,
  }
}

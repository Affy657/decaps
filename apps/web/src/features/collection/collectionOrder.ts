import type { CollectedBeer } from './collectedBeer'

export const COLLECTION_ORDERS = [
  'newest',
  'oldest',
  'bestRated',
  'name',
  'strongest',
  'lightest',
  'largestFormat',
] as const
export type CollectionOrder = (typeof COLLECTION_ORDERS)[number]

type Comparison = (first: CollectedBeer, second: CollectedBeer) => number

const addedAt = ({ formats }: CollectedBeer) =>
  Math.min(...formats.map(({ scannedAt }) => Date.parse(scannedAt)))
const largestVolume = ({ formats }: CollectedBeer) =>
  Math.max(...formats.map(({ volumeCentiliters }) => volumeCentiliters))

const newestFirst: Comparison = (first, second) => addedAt(second) - addedAt(first)

const COMPARISONS: Record<CollectionOrder, Comparison> = {
  newest: newestFirst,
  oldest: (first, second) => addedAt(first) - addedAt(second),
  bestRated: (first, second) => (second.rating ?? 0) - (first.rating ?? 0),
  name: (first, second) => first.name.localeCompare(second.name),
  strongest: (first, second) => (second.alcoholByVolume ?? -1) - (first.alcoholByVolume ?? -1),
  lightest: (first, second) => (first.alcoholByVolume ?? 100) - (second.alcoholByVolume ?? 100),
  largestFormat: (first, second) => largestVolume(second) - largestVolume(first),
}

export function sortBeers(
  beers: readonly CollectedBeer[],
  order: CollectionOrder,
): readonly CollectedBeer[] {
  return beers.toSorted(
    (first, second) => COMPARISONS[order](first, second) || newestFirst(first, second),
  )
}

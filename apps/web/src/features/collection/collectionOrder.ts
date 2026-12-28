import { alcoholUnitsIn } from '@/shared/domain/alcohol'
import { volumeOf } from '@/shared/domain/format'
import type { CollectedBeer } from './collectedBeer'

export const COLLECTION_ORDERS = [
  'newest',
  'oldest',
  'bestRated',
  'name',
  'strongest',
  'lightest',
  'mostUnits',
  'fewestUnits',
  'largestFormat',
] as const
export type CollectionOrder = (typeof COLLECTION_ORDERS)[number]

type Comparison = (first: CollectedBeer, second: CollectedBeer) => number

const addedAt = (beer: CollectedBeer) => Date.parse(beer.addedAt)
const largestVolume = ({ formats }: CollectedBeer) =>
  Math.max(...formats.map(({ format }) => volumeOf(format)))

const unitsOf = ({ formats, alcoholByVolume }: CollectedBeer, unknown: number) =>
  formats.map(({ format }) => alcoholUnitsIn(format, alcoholByVolume) ?? unknown)
const mostUnits = (beer: CollectedBeer) => Math.max(...unitsOf(beer, -1))
const fewestUnits = (beer: CollectedBeer) => Math.min(...unitsOf(beer, Number.MAX_VALUE))

const newestFirst: Comparison = (first, second) => addedAt(second) - addedAt(first)

const COMPARISONS: Record<CollectionOrder, Comparison> = {
  newest: newestFirst,
  oldest: (first, second) => addedAt(first) - addedAt(second),
  bestRated: (first, second) => (second.rating ?? 0) - (first.rating ?? 0),
  name: (first, second) => first.name.localeCompare(second.name),
  strongest: (first, second) => (second.alcoholByVolume ?? -1) - (first.alcoholByVolume ?? -1),
  lightest: (first, second) => (first.alcoholByVolume ?? 100) - (second.alcoholByVolume ?? 100),
  mostUnits: (first, second) => mostUnits(second) - mostUnits(first),
  fewestUnits: (first, second) => fewestUnits(first) - fewestUnits(second),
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

export function putFirst(
  beers: readonly CollectedBeer[],
  first: readonly string[],
): readonly CollectedBeer[] {
  const chosen = first.flatMap((id) => beers.find((beer) => beer.id === id) ?? [])
  return [...chosen, ...beers.filter((beer) => !chosen.includes(beer))]
}

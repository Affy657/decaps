import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Series, ShownBeer } from '@/shared/api/client'

const CRATE_PLACES = 5

export type Place = {
  readonly beer: ShownBeer
  readonly owned: CollectedBeer | undefined
}

export type FilledSeries = Omit<Series, 'beers'> & {
  readonly places: readonly Place[]
  readonly found: number
  readonly isComplete: boolean
}

export function fillSeries(
  { beers, ...series }: Series,
  collection: readonly CollectedBeer[],
): FilledSeries {
  const owned = new Map(collection.map((beer) => [beer.id, beer]))
  const places = beers.map((beer) => ({ beer, owned: owned.get(beer.id) }))
  const found = places.filter((place) => place.owned !== undefined).length
  return { ...series, places, found, isComplete: found === places.length }
}

export const missingShare = ({ found, places }: FilledSeries) => 1 - found / places.length

export function crateOf(places: readonly Place[]): readonly Place[] {
  if (places.length <= CRATE_PLACES) return places
  const found = places.filter(({ owned }) => owned !== undefined)
  const missing = places.filter(({ owned }) => owned === undefined)
  const share = Math.floor((CRATE_PLACES * found.length) / places.length)
  const shown = found.slice(0, Math.max(share, Math.min(found.length, 1)))
  return [...shown, ...missing.slice(0, CRATE_PLACES - shown.length)]
}

export function advancedBy(
  beer: CollectedBeer,
  series: readonly Series[],
  collection: readonly CollectedBeer[],
): readonly FilledSeries[] {
  return series
    .filter(({ beers }) => beers.some(({ id }) => id === beer.id))
    .map((one) => fillSeries(one, [...collection, beer]))
    .toSorted((one, other) => missingShare(one) - missingShare(other))
}

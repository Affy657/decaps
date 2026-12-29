import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Series, ShownBeer } from '@/shared/api/client'

const CRATE_PLACES = 8
const STARTED = 0
const COMPLETE = 1
const TO_START = 2

export type Place = {
  readonly beer: ShownBeer
  readonly owned: CollectedBeer | undefined
}

export type FilledSeries = Pick<Series, 'id' | 'title' | 'story'> & {
  readonly places: readonly Place[]
  readonly found: number
  readonly isComplete: boolean
}

export function fillSeries(
  { id, title, story, beers }: Series,
  collection: readonly CollectedBeer[],
): FilledSeries {
  const owned = new Map(collection.map((beer) => [beer.id, beer]))
  const places = beers.map((beer) => ({ beer, owned: owned.get(beer.id) }))
  const found = places.filter((place) => place.owned !== undefined).length
  return { id, title, story, places, found, isComplete: found === places.length }
}

function stageOf({ found, isComplete }: FilledSeries): number {
  if (isComplete) return COMPLETE
  return found > 0 ? STARTED : TO_START
}

const missingShare = ({ found, places }: FilledSeries) => 1 - found / places.length

export function fillAll(
  series: readonly Series[],
  collection: readonly CollectedBeer[],
): readonly FilledSeries[] {
  return series
    .map((one) => fillSeries(one, collection))
    .toSorted(
      (one, other) => stageOf(one) - stageOf(other) || missingShare(one) - missingShare(other),
    )
}

export function crateOf(places: readonly Place[]): readonly Place[] {
  if (places.length <= CRATE_PLACES) return places
  const found = places.filter(({ owned }) => owned !== undefined)
  const missing = places.filter(({ owned }) => owned === undefined)
  const share = Math.floor((CRATE_PLACES * found.length) / places.length)
  const shown = found.slice(0, Math.max(share, Math.min(found.length, 1)))
  return [...shown, ...missing.slice(0, CRATE_PLACES - shown.length)]
}

export const holding = ({ id }: CollectedBeer, series: readonly Series[]) =>
  series.filter(({ beers }) => beers.some((beer) => beer.id === id))

export function advancedBy(
  beer: CollectedBeer,
  series: readonly Series[],
  collection: readonly CollectedBeer[],
): readonly FilledSeries[] {
  return series
    .map((one) => fillSeries(one, [...collection, beer]))
    .toSorted((one, other) => missingShare(one) - missingShare(other))
}

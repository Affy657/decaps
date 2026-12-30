import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Series, ShownBeer } from '@/shared/api/client'

const CRATE_PLACES = 5

export type CratePlace = {
  readonly beer: Pick<ShownBeer, 'id' | 'format'>
  readonly owned: CollectedBeer | undefined
}

export type Place = CratePlace & { readonly beer: ShownBeer }

export type Filling<Held extends CratePlace = CratePlace> = {
  readonly places: readonly Held[]
  readonly found: number
  readonly isComplete: boolean
}

export type FilledSeries = Omit<Series, 'beers'> & Filling<Place>

export function fill<Held extends CratePlace>(places: readonly Held[]): Filling<Held> {
  const found = places.filter(({ owned }) => owned !== undefined).length
  return { places, found, isComplete: found === places.length }
}

export function fillSeries(
  { beers, ...series }: Series,
  collection: readonly CollectedBeer[],
): FilledSeries {
  const owned = new Map(collection.map((beer) => [beer.id, beer]))
  return { ...series, ...fill(beers.map((beer) => ({ beer, owned: owned.get(beer.id) }))) }
}

export const countComplete = (
  series: readonly Series[],
  collection: readonly CollectedBeer[],
): number => series.filter((one) => fillSeries(one, collection).isComplete).length

export const missingShare = ({ found, places }: Filling) => 1 - found / places.length

export function crateOf(places: readonly CratePlace[]): readonly CratePlace[] {
  if (places.length <= CRATE_PLACES) return places
  const found = places.filter(({ owned }) => owned !== undefined)
  const missing = places.filter(({ owned }) => owned === undefined)
  const share = Math.floor((CRATE_PLACES * found.length) / places.length)
  const shown = found.slice(0, Math.max(share, Math.min(found.length, 1)))
  return [...shown, ...missing.slice(0, CRATE_PLACES - shown.length)]
}

export type Advance = Pick<Series, 'id' | 'title'> & {
  readonly found: number
  readonly total: number
}

export const seriesWith = (beerId: string, series: readonly Series[]): readonly Series[] =>
  series.filter(({ beers }) => beers.some(({ id }) => id === beerId))

export function advancedBy(
  beerId: string,
  series: readonly Series[],
  collection: readonly CollectedBeer[],
): readonly Advance[] {
  const owned = new Set([...collection.map(({ id }) => id), beerId])
  return series
    .map(({ id, title, beers }) => ({
      id,
      title,
      found: beers.filter((beer) => owned.has(beer.id)).length,
      total: beers.length,
    }))
    .toSorted((one, other) => other.found / other.total - one.found / one.total)
}

import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Country, MappedBrewery } from '@/shared/api/client'
import { groupedBy } from './groupedBy'
import { toMap, type MapPoint } from './projection'

export type FoundBrewery = Omit<MappedBrewery, 'beers' | 'coordinates'> & {
  readonly mine: readonly CollectedBeer[]
  readonly place: MapPoint | null
}

export type PlacedBrewery = FoundBrewery & { readonly place: MapPoint }

export type FoundCountry = {
  readonly country: Country
  readonly breweries: readonly FoundBrewery[]
  readonly found: number
}

export const isFound = ({ mine }: FoundBrewery) => mine.length > 0

export const isPlaced = (brewery: FoundBrewery): brewery is PlacedBrewery => brewery.place !== null

export const countFound = (breweries: readonly FoundBrewery[]) => breweries.filter(isFound).length

export const foundFirst = <Brewery extends FoundBrewery>(breweries: readonly Brewery[]) =>
  breweries.toSorted((one, other) => Number(isFound(other)) - Number(isFound(one)))

export function findBreweries(
  breweries: readonly MappedBrewery[],
  collection: readonly CollectedBeer[],
): readonly FoundBrewery[] {
  const owned = new Map(collection.map((beer) => [beer.id, beer]))
  return foundFirst(
    breweries.map(({ beers, coordinates, ...brewery }) => ({
      ...brewery,
      mine: beers.flatMap((id) => owned.get(id) ?? []),
      place: coordinates === null ? null : toMap(coordinates),
    })),
  )
}

export function byCountry(breweries: readonly FoundBrewery[]): readonly FoundCountry[] {
  return [...groupedBy(breweries, ({ country }) => country)]
    .map(([country, brewed]) => ({ country, breweries: brewed, found: countFound(brewed) }))
    .toSorted(
      (one, other) => other.found - one.found || other.breweries.length - one.breweries.length,
    )
}

export const foundCountries = (breweries: readonly FoundBrewery[]): ReadonlySet<string> =>
  new Set(breweries.filter(isFound).map(({ country }) => country))

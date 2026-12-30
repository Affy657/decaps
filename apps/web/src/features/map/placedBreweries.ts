import { countFound, isFound, type FoundBrewery } from '@/features/breweries/foundBreweries'
import type { Country } from '@/shared/api/client'
import { groupedBy } from './groupedBy'
import { toMap, type MapPoint } from './projection'

export type PlacedBrewery = FoundBrewery & { readonly place: MapPoint }

export type FoundCountry = {
  readonly country: Country
  readonly breweries: readonly FoundBrewery[]
  readonly found: number
}

export const placeBreweries = (breweries: readonly FoundBrewery[]): readonly PlacedBrewery[] =>
  breweries.flatMap((brewery) =>
    brewery.coordinates === null ? [] : { ...brewery, place: toMap(brewery.coordinates) },
  )

export function byCountry(breweries: readonly FoundBrewery[]): readonly FoundCountry[] {
  return [...groupedBy(breweries, ({ country }) => country)]
    .map(([country, brewed]) => ({ country, breweries: brewed, found: countFound(brewed) }))
    .toSorted(
      (one, other) => other.found - one.found || other.breweries.length - one.breweries.length,
    )
}

export const foundCountries = (breweries: readonly FoundBrewery[]): ReadonlySet<string> =>
  new Set(breweries.filter(isFound).map(({ country }) => country))

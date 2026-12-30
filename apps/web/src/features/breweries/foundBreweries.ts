import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { MappedBrewery } from '@/shared/api/client'

export type FoundBrewery = Omit<MappedBrewery, 'beers'> & {
  readonly mine: readonly CollectedBeer[]
}

export const isFound = ({ mine }: FoundBrewery) => mine.length > 0

export const countFound = (breweries: readonly FoundBrewery[]) => breweries.filter(isFound).length

export const foundFirst = <Brewery extends FoundBrewery>(breweries: readonly Brewery[]) =>
  breweries.toSorted((one, other) => Number(isFound(other)) - Number(isFound(one)))

export function findBreweries(
  breweries: readonly MappedBrewery[],
  collection: readonly CollectedBeer[],
): readonly FoundBrewery[] {
  const owned = new Map(collection.map((beer) => [beer.id, beer]))
  return foundFirst(
    breweries.map(({ beers, ...brewery }) => ({
      ...brewery,
      mine: beers.flatMap((id) => owned.get(id) ?? []),
    })),
  )
}

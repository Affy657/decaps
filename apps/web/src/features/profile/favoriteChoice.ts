import {
  favoriteFormatOf,
  type CollectedBeer,
  type Collection,
} from '@/features/collection/collectedBeer'
import type { Favorite } from '@/features/collection/collectionCache'
import type { BeerFormat } from '@/shared/domain/format'
import { FAVORITE_PLACES } from './FavoriteTiles'

export function favoriteBeersOf({ beers, favorites }: Collection): readonly CollectedBeer[] {
  return favorites
    .map((favorite) => beers.find(({ id }) => id === favorite))
    .filter((beer) => beer !== undefined)
}

export const favoriteOf = (beer: CollectedBeer): Favorite => ({
  beer: beer.id,
  format: favoriteFormatOf(beer),
})

export const placeOf = (chosen: readonly Favorite[], { id }: CollectedBeer): number =>
  chosen.findIndex(({ beer }) => beer === id)

export const isFull = (chosen: readonly Favorite[]) => chosen.length >= FAVORITE_PLACES

export const isSameChoice = (one: readonly Favorite[], other: readonly Favorite[]): boolean =>
  one.length === other.length &&
  one.every(({ beer, format }, place) => {
    const compared = other[place]
    return beer === compared?.beer && format === compared.format
  })

export function afterTap(chosen: readonly Favorite[], beer: CollectedBeer): readonly Favorite[] {
  if (placeOf(chosen, beer) >= 0) return chosen.filter((favorite) => favorite.beer !== beer.id)
  return isFull(chosen) ? chosen : [...chosen, favoriteOf(beer)]
}

export const withFormat = (
  chosen: readonly Favorite[],
  { id }: CollectedBeer,
  format: BeerFormat,
): readonly Favorite[] =>
  chosen.map((favorite) => (favorite.beer === id ? { ...favorite, format } : favorite))

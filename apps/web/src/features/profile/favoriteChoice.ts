import type { CollectedBeer, Collection } from '@/features/collection/collectedBeer'
import { FAVORITE_PLACES } from './FavoriteTiles'

export function favoriteBeersOf({ beers, favorites }: Collection): readonly CollectedBeer[] {
  return favorites
    .map((favorite) => beers.find(({ id }) => id === favorite))
    .filter((beer) => beer !== undefined)
}

export function favoritesFirst(collection: Collection): readonly CollectedBeer[] {
  const favorites = favoriteBeersOf(collection)
  return [...favorites, ...collection.beers.filter((beer) => !favorites.includes(beer))]
}

export const isFull = (chosen: readonly string[]) => chosen.length >= FAVORITE_PLACES

export function afterTap(chosen: readonly string[], beer: string): readonly string[] {
  if (chosen.includes(beer)) return chosen.filter((favorite) => favorite !== beer)
  return isFull(chosen) ? chosen : [...chosen, beer]
}

import type { CollectedBeer } from '@/features/collection/collectedBeer'
import { sortBeers } from '@/features/collection/collectionOrder'
import type { Rating } from '@/shared/domain/rating'

export type CommonBeer = {
  readonly beer: CollectedBeer
  readonly myRating: Rating | null
  readonly theirRating: Rating | null
}

export function commonBeersOf(
  mine: readonly CollectedBeer[],
  theirs: readonly CollectedBeer[],
): readonly CommonBeer[] {
  const theirRatings = new Map(theirs.map(({ id, rating }) => [id, rating]))
  return sortBeers(mine, 'newest').flatMap((beer) => {
    const theirRating = theirRatings.get(beer.id)
    return theirRating === undefined ? [] : [{ beer, myRating: beer.rating, theirRating }]
  })
}

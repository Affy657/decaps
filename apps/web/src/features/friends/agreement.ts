import type { CollectedBeer } from '@/features/collection/collectedBeer'
import type { Rating } from '@/shared/domain/rating'

export const FEWEST_RATED_BEERS = 3
export const PERCENT_LOST_PER_STAR = 25

export type RatedByBoth = {
  readonly beer: CollectedBeer
  readonly myRating: Rating
  readonly theirRating: Rating
}

export type CommonTastes = {
  readonly agreement: number
  readonly mostDivisive: RatedByBoth | null
}

const gapOf = ({ myRating, theirRating }: RatedByBoth) => Math.abs(myRating - theirRating)

function ratedByBoth(
  mine: readonly CollectedBeer[],
  theirs: readonly CollectedBeer[],
): readonly RatedByBoth[] {
  const theirRatings = new Map(theirs.map(({ id, rating }) => [id, rating]))
  return mine.flatMap((beer) => {
    const theirRating = theirRatings.get(beer.id) ?? null
    if (beer.rating === null || theirRating === null) return []
    return [{ beer, myRating: beer.rating, theirRating }]
  })
}

export function commonTastesOf(
  mine: readonly CollectedBeer[],
  theirs: readonly CollectedBeer[],
): CommonTastes | null {
  const rated = ratedByBoth(mine, theirs)
  if (rated.length < FEWEST_RATED_BEERS) return null
  const starsApart = rated.reduce((total, beer) => total + gapOf(beer), 0)
  const percent = Math.floor(100 - (PERCENT_LOST_PER_STAR * starsApart) / rated.length)
  const [widest] = rated
    .filter((beer) => gapOf(beer) > 0)
    .toSorted((one, other) => gapOf(other) - gapOf(one))
  return { agreement: Math.max(0, percent), mostDivisive: widest ?? null }
}

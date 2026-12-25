import type { Collection } from '@/features/collection/collectedBeer'
import {
  averageRatingOf,
  countColors,
  countFormats,
  type ColorCount,
} from '@/features/profile/collectionStatistics'
import type { MemberProfile, Profile } from '@/shared/api/client'
import { BEER_COLORS, type BeerColor } from '@/shared/domain/beer'

export type MemberStatistics = Pick<
  MemberProfile,
  | 'username'
  | 'badgeColor'
  | 'tier'
  | 'photo'
  | 'beerCount'
  | 'formatCount'
  | 'level'
  | 'averageRating'
> & { readonly colors: readonly ColorCount[] }

export function myStatistics(
  { username, badgeColor, photo }: Profile,
  { beers, progress }: Collection,
): MemberStatistics {
  return {
    username,
    badgeColor,
    tier: progress.tier,
    photo,
    beerCount: beers.length,
    colors: countColors(beers),
    formatCount: countFormats(beers).reduce((total, { count }) => total + count, 0),
    level: progress.level,
    averageRating: averageRatingOf(beers),
  }
}

export function favoriteColorOf(colors: readonly ColorCount[]): BeerColor | null {
  const beerCountOf = (color: BeerColor) =>
    colors.find((counted) => counted.color === color)?.beerCount ?? 0
  const [favorite] = BEER_COLORS.filter((color) => beerCountOf(color) > 0).toSorted(
    (one, other) => beerCountOf(other) - beerCountOf(one),
  )
  return favorite ?? null
}

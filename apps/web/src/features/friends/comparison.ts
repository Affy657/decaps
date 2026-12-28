import type { Collection } from '@/features/collection/collectedBeer'
import {
  averageRatingOf,
  countColors,
  countFormats,
  type ColorCount,
} from '@/features/profile/collectionStatistics'
import type { MemberProfile, Profile } from '@/shared/api/client'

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

import type { Drink } from '@/shared/domain/alcohol'
import { MOST_RECENT_BEERS, type RecentBeer } from '@/shared/recentBeers'
import type { BeerChoice } from './drink'
import type { BeerChoices } from './useBeerChoices'

export function recentIn(
  beers: readonly RecentBeer[],
  choices: BeerChoices,
): readonly (BeerChoice | Drink)[] {
  const offered = choices.size > MOST_RECENT_BEERS ? choices : null
  return beers
    .map((beer) => (typeof beer === 'string' ? offered?.get(beer) : beer))
    .filter((beer) => beer !== undefined)
}

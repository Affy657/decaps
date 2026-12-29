import type { Drink } from './domain/alcohol'
import { keptDrinkIn } from './keptDrink'
import { forget, keep, readKeptData } from './storage'

const RECENT_BEERS = 'recent-beers'
export const MOST_RECENT_BEERS = 5

export type RecentBeer = string | Drink

export const keyOf = (beer: RecentBeer): string =>
  typeof beer === 'string' ? beer : `${beer.centiliters} ${beer.alcoholByVolume}`

export const writtenRecentBeers = (beers: readonly RecentBeer[]) => ({
  [RECENT_BEERS]: JSON.stringify(beers),
})

export function readRecentBeers(): readonly RecentBeer[] {
  const kept = readKeptData(RECENT_BEERS)
  if (!Array.isArray(kept)) return []
  const beers: readonly unknown[] = kept
  return beers
    .map((beer) => (typeof beer === 'string' ? beer : keptDrinkIn(beer)))
    .filter((beer) => beer !== null)
}

export function rememberBeer(beer: RecentBeer): void {
  const others = readRecentBeers().filter((other) => keyOf(other) !== keyOf(beer))
  keep(RECENT_BEERS, JSON.stringify([beer, ...others].slice(0, MOST_RECENT_BEERS)))
}

export const forgetRecentBeers = () => forget(RECENT_BEERS)

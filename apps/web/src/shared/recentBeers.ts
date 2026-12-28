import type { Drink } from './domain/alcohol'
import { forget, keep, readKeptData } from './storage'

const RECENT_BEERS = 'recent-beers'
export const MOST_RECENT_BEERS = 5

export type RecentBeer = string | Drink

export const keyOf = (beer: RecentBeer): string =>
  typeof beer === 'string' ? beer : `${beer.centiliters} ${beer.alcoholByVolume}`

function drinkIn(kept: unknown): Drink | null {
  if (typeof kept !== 'object' || kept === null) return null
  if (!('centiliters' in kept) || !('alcoholByVolume' in kept)) return null
  const { centiliters, alcoholByVolume } = kept
  return typeof centiliters === 'number' && typeof alcoholByVolume === 'number'
    ? { centiliters, alcoholByVolume }
    : null
}

export const writtenRecentBeers = (beers: readonly RecentBeer[]) => ({
  [RECENT_BEERS]: JSON.stringify(beers),
})

export function readRecentBeers(): readonly RecentBeer[] {
  const kept = readKeptData(RECENT_BEERS)
  if (!Array.isArray(kept)) return []
  const beers: readonly unknown[] = kept
  return beers
    .map((beer) => (typeof beer === 'string' ? beer : drinkIn(beer)))
    .filter((beer) => beer !== null)
}

export function rememberBeer(beer: RecentBeer): void {
  const others = readRecentBeers().filter((other) => keyOf(other) !== keyOf(beer))
  keep(RECENT_BEERS, JSON.stringify([beer, ...others].slice(0, MOST_RECENT_BEERS)))
}

export const forgetRecentBeers = () => forget(RECENT_BEERS)

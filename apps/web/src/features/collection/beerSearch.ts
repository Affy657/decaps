import { matchesSearch } from '@/shared/matchesSearch'
import type { CollectedBeer } from './collectedBeer'

export function searchBeers(
  beers: readonly CollectedBeer[],
  search: string,
): readonly CollectedBeer[] {
  const matches = matchesSearch(search)
  return beers.filter(({ name }) => matches(name))
}

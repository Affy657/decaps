import { PATHS } from '@/shared/paths'
import type { ChosenBeer } from './useAdmin'

export function mergePath(beer: ChosenBeer, other?: ChosenBeer): string {
  const chosen = new URLSearchParams({ beer: beer.id, name: beer.name })
  if (other !== undefined) {
    chosen.set('other', other.id)
    chosen.set('otherName', other.name)
  }
  return `${PATHS.merge}?${chosen.toString()}`
}

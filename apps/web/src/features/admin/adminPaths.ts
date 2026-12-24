import { PATHS } from '@/shared/paths'
import type { ChosenBeer } from './useAdmin'

export function chosenBeer(id: string | null, name: string | null): ChosenBeer | null {
  return id === null || name === null ? null : { id, name }
}

export const entryPath = (beer: string) => `${PATHS.catalog}/${beer}`

export function claimPath(claim: string, right: ChosenBeer): string {
  const chosen = new URLSearchParams({ beer: right.id, name: right.name })
  return `${PATHS.claims}/${claim}?${chosen.toString()}`
}

export function mergePath(beer: ChosenBeer, other?: ChosenBeer): string {
  const chosen = new URLSearchParams({ beer: beer.id, name: beer.name })
  if (other !== undefined) {
    chosen.set('other', other.id)
    chosen.set('otherName', other.name)
  }
  return `${PATHS.merge}?${chosen.toString()}`
}

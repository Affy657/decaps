import type { BeerFormat } from '@/shared/domain/format'
import type { Addition } from './additionApi'

export type Draft = {
  readonly name: string
  readonly knownBeer: string | null
  readonly format: BeerFormat | null
}

export const EMPTY_DRAFT: Draft = { name: '', knownBeer: null, format: null }

export function contentOf({
  name,
  knownBeer,
  format,
}: Draft): Pick<Addition, 'beer' | 'format'> | null {
  const typed = name.trim()
  if (typed === '' || format === null) return null
  return { format, beer: knownBeer === null ? { name: typed } : { beerId: knownBeer } }
}

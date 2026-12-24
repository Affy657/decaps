import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import type { Addition } from './additionApi'

export type NamedBeer = {
  readonly name: string
  readonly knownBeer: string | null
}

export type Draft = NamedBeer & {
  readonly format: BeerFormat | null
}

export const UNNAMED: NamedBeer = { name: '', knownBeer: null }
export const EMPTY_DRAFT: Draft = { ...UNNAMED, format: null }

export const beerOf = ({ name, knownBeer }: NamedBeer): Addition['beer'] =>
  knownBeer === null ? { name: keptBeerName(name) } : { beerId: knownBeer }

export function contentOf({ format, ...beer }: Draft): Pick<Addition, 'beer' | 'format'> | null {
  if (!isBeerName(beer.name) || format === null) return null
  return { format, beer: beerOf(beer) }
}

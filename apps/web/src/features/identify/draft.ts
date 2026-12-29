import type { BeerSuggestion } from '@/shared/api/client'
import { percentageIn } from '@/shared/domain/alcohol'
import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import { holdsWords } from '@/shared/matchesSearch'
import type { Addition } from './additionApi'

export type NamedBeer = {
  readonly name: string
  readonly knownBeer: BeerSuggestion | null
}

export type Label = {
  readonly variant: string
  readonly strength: string
  readonly origin: string
}

export type Draft = NamedBeer &
  Label & {
    readonly format: BeerFormat | null
  }

export const UNNAMED: NamedBeer = { name: '', knownBeer: null }
export const EMPTY_DRAFT: Draft = {
  ...UNNAMED,
  variant: '',
  strength: '',
  origin: '',
  format: null,
}

const NOTHING_READ = { variant: null, alcoholByVolume: null, origin: null }

export const beerOf = ({ name, knownBeer }: NamedBeer): Addition['beer'] =>
  knownBeer === null ? { name: keptBeerName(name) } : { beerId: knownBeer.id }

export const isBlank = (typed: string) => typed.trim() === ''

export const isStrength = (typed: string) => isBlank(typed) || percentageIn(typed) !== null

export function fullNameOf({ name, variant }: Draft): string {
  const alone = keptBeerName(name)
  const whole = keptBeerName(`${name} ${variant}`)
  return holdsWords(alone, variant) || !isBeerName(whole) ? alone : whole
}

const readOn = (typed: string) => (isBlank(typed) ? null : keptBeerName(typed))

export function contentOf(draft: Draft): Omit<Addition, 'gtin' | 'scanId' | 'photo'> | null {
  const { name, knownBeer, format, variant, strength, origin } = draft
  if (!isBeerName(name) || format === null) return null
  if (knownBeer !== null) return { format, beer: beerOf(draft), ...NOTHING_READ }
  if (!isStrength(strength)) return null
  return {
    format,
    beer: { name: fullNameOf(draft) },
    variant: readOn(variant),
    alcoholByVolume: percentageIn(strength)?.toString() ?? null,
    origin: readOn(origin),
  }
}

import type { BeerSuggestion } from '@/shared/api/client'
import { isEnergyDrinkCode } from '@/features/extras/energyDrinkCodes'
import {
  isAlcoholFree,
  isSaidAlcoholFree,
  percentageIn,
  withoutAlcoholFreeWords,
} from '@/shared/domain/alcohol'
import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'
import { holdsWords } from '@/shared/matchesSearch'
import type { Addition, UnknownExtra } from './additionApi'

export const ADDED_KINDS = ['beer', 'energyDrink'] as const
export type AddedKind = (typeof ADDED_KINDS)[number]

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
    readonly kind: AddedKind
    readonly format: BeerFormat | null
  }

export const UNNAMED: NamedBeer = { name: '', knownBeer: null }
export const EMPTY_DRAFT: Draft = {
  ...UNNAMED,
  kind: 'beer',
  variant: '',
  strength: '',
  origin: '',
  format: null,
}

const USUAL_ENERGY_DRINK_FORMAT: BeerFormat = 'slimCan25'

export const draftFor = (gtin: Gtin): Draft =>
  isEnergyDrinkCode(gtin)
    ? { ...EMPTY_DRAFT, kind: 'energyDrink', format: USUAL_ENERGY_DRINK_FORMAT }
    : EMPTY_DRAFT

const ALCOHOL_FREE_STRENGTH = '0'
const NOTHING_READ = { variant: null, alcoholByVolume: null, origin: null }

export const beerOf = ({ name, knownBeer }: NamedBeer): Addition['beer'] =>
  knownBeer === null ? { name: keptBeerName(name) } : { beerId: knownBeer.id }

export const isBlank = (typed: string) => typed.trim() === ''

export const isStrength = (typed: string) => isBlank(typed) || percentageIn(typed) !== null

export function readAlcoholFree({ name, variant, strength }: Draft): boolean | null {
  const alcoholByVolume = percentageIn(strength)
  if (alcoholByVolume !== null) return isAlcoholFree(alcoholByVolume)
  return isSaidAlcoholFree(`${name} ${variant}`) ? true : null
}

export const hasNoAlcohol = (draft: Draft) =>
  draft.knownBeer?.alcoholFree ?? readAlcoholFree(draft) === true

export const withoutAlcohol = (draft: Draft): Draft => ({
  ...draft,
  knownBeer: null,
  strength: ALCOHOL_FREE_STRENGTH,
})

export const withAlcohol = (draft: Draft): Draft => ({
  ...draft,
  knownBeer: null,
  name: withoutAlcoholFreeWords(draft.name),
  variant: withoutAlcoholFreeWords(draft.variant),
  strength: '',
})

export function renamed(draft: Draft, beer: NamedBeer): Draft {
  const changed = { ...draft, ...beer }
  const isForgotten =
    beer.knownBeer === null &&
    draft.knownBeer?.alcoholFree === true &&
    !isSaidAlcoholFree(draft.name)
  return isForgotten ? withoutAlcohol(changed) : changed
}

export const asKind = (draft: Draft, kind: AddedKind): Draft => ({
  ...renamed(draft, { name: draft.name, knownBeer: null }),
  kind,
  format: kind === 'beer' && draft.format === USUAL_ENERGY_DRINK_FORMAT ? null : draft.format,
})

function completed(name: string, words: string): string {
  const alone = keptBeerName(name)
  const whole = keptBeerName(`${name} ${words}`)
  return holdsWords(alone, words) || !isBeerName(whole) ? alone : whole
}

export function fullNameOf(draft: Draft, alcoholFree: string): string {
  const name = completed(draft.name, draft.variant)
  return readAlcoholFree(draft) === true && !isSaidAlcoholFree(name)
    ? completed(name, alcoholFree)
    : name
}

const readOn = (typed: string) => (isBlank(typed) ? null : keptBeerName(typed))

type Sent = 'gtin' | 'scanId' | 'photo' | 'backPhoto'
type Content = Omit<Addition, Sent> | Omit<UnknownExtra, Sent>

export function contentOf(draft: Draft, alcoholFree: string): Content | null {
  const { kind, name, knownBeer, format, variant, strength, origin } = draft
  if (!isBeerName(name) || format === null) return null
  if (kind !== 'beer') return { format, name: keptBeerName(name) }
  if (knownBeer !== null) return { format, beer: beerOf(draft), ...NOTHING_READ }
  if (!isStrength(strength)) return null
  return {
    format,
    beer: { name: fullNameOf(draft, alcoholFree) },
    variant: readOn(variant),
    alcoholByVolume: percentageIn(strength)?.toString() ?? null,
    origin: readOn(origin),
  }
}

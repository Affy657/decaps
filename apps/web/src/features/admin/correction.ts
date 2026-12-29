import type { BeerCorrection, WholeEntry } from '@/shared/api/client'
import { strengthIn } from '@/shared/domain/alcohol'
import type { BeerColor, BeerStyle } from '@/shared/domain/beer'

export type KnownFacts = Pick<
  WholeEntry,
  'name' | 'brand' | 'variant' | 'style' | 'color' | 'alcoholByVolume'
>

export type CorrectionDraft = {
  readonly brand: string
  readonly variant: string
  readonly style: BeerStyle | null
  readonly color: BeerColor | null
  readonly strength: string
}

export const EMPTY_ENTRY: CorrectionDraft = {
  brand: '',
  variant: '',
  style: null,
  color: null,
  strength: '',
}

function lastWordOf(name: string): string {
  const words = name.split(' ')
  return words.length > 1 ? (words.at(-1) ?? '') : ''
}

function nameBefore(variant: string, name: string): string {
  const isAtTheEnd = name.toLowerCase().endsWith(` ${variant.toLowerCase()}`)
  return isAtTheEnd ? name.slice(0, -variant.length).trim() : name
}

export function draftOf(beer: KnownFacts): CorrectionDraft {
  const variant = beer.variant ?? lastWordOf(beer.name)
  return {
    brand: beer.brand ?? nameBefore(variant, beer.name),
    variant,
    style: beer.style,
    color: beer.color,
    strength: beer.alcoholByVolume?.toString() ?? '',
  }
}

function strengthOf(typed: string): number | null | undefined {
  return typed.trim() === '' ? null : (strengthIn(typed) ?? undefined)
}

function nameOf(brand: string, variant: string, beer: KnownFacts | null): string {
  const isUntouched = brand === beer?.brand && variant === beer.variant
  return isUntouched ? beer.name : `${brand} ${variant}`
}

export function correctionOf(
  draft: CorrectionDraft,
  beer: KnownFacts | null,
): BeerCorrection | null {
  const { style, color } = draft
  const brand = draft.brand.trim()
  const variant = draft.variant.trim()
  const alcoholByVolume = strengthOf(draft.strength)
  if (brand === '' || variant === '' || color === null || alcoholByVolume === undefined) return null
  return { name: nameOf(brand, variant, beer), brand, variant, style, color, alcoholByVolume }
}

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

export function draftOf(beer: KnownFacts): CorrectionDraft {
  const words = beer.name.split(' ')
  const lastWord = words.length > 1 ? words.at(-1) : undefined
  const firstWords = lastWord === undefined ? beer.name : words.slice(0, -1).join(' ')
  return {
    brand: beer.brand ?? firstWords,
    variant: beer.variant ?? lastWord ?? '',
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

import type { AdditionToCheck, BeerCorrection } from '@/shared/api/client'
import type { BeerColor, BeerStyle } from '@/shared/domain/beer'
import type { BeerFormat } from '@/shared/domain/format'

const ONE_DECIMAL_AT_MOST = /^\d{1,3}(?:[.,]\d)?$/
const STRONGEST_BEER = 100

export type CorrectionDraft = {
  readonly brand: string
  readonly variant: string
  readonly style: BeerStyle | null
  readonly color: BeerColor | null
  readonly strength: string
  readonly format: BeerFormat | null
}

export function draftOf(beer: AdditionToCheck['beer']): CorrectionDraft {
  const words = beer.name.split(' ')
  const lastWord = words.length > 1 ? words.at(-1) : undefined
  const firstWords = lastWord === undefined ? beer.name : words.slice(0, -1).join(' ')
  return {
    brand: beer.brand ?? firstWords,
    variant: beer.variant ?? lastWord ?? '',
    style: beer.style,
    color: beer.color,
    strength: beer.alcoholByVolume?.toString() ?? '',
    format: beer.format,
  }
}

function strengthOf(typed: string): number | null | undefined {
  const text = typed.trim()
  if (text === '') return null
  if (!ONE_DECIMAL_AT_MOST.test(text)) return undefined
  const strength = Number(text.replace(',', '.'))
  return strength <= STRONGEST_BEER ? strength : undefined
}

export function correctionOf(draft: CorrectionDraft): BeerCorrection | null {
  const { style, color } = draft
  const brand = draft.brand.trim()
  const variant = draft.variant.trim()
  const alcoholByVolume = strengthOf(draft.strength)
  if (brand === '' || variant === '' || color === null || alcoholByVolume === undefined) return null
  return { name: `${brand} ${variant}`, brand, variant, style, color, alcoholByVolume }
}

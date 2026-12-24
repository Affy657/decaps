import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import type { CollectedBeer } from './collectedBeer'

export const CHANGEABLE_FIELDS = ['name', 'color', 'style', 'alcoholByVolume'] as const
export type ChangeableField = (typeof CHANGEABLE_FIELDS)[number]

export type BeerChange = { readonly field: ChangeableField; readonly value: string }
export type ChangeDraft = { readonly field: ChangeableField; readonly typed: string }

const STRONGEST = 100
const PERCENTAGE = /^(\d{1,3}(?:[.,]\d0*)?)\s*%?$/

function percentageIn(typed: string): string | null {
  const digits = PERCENTAGE.exec(typed.trim())?.[1]
  if (digits === undefined) return null
  const percentage = Number(digits.replace(',', '.'))
  return percentage > STRONGEST ? null : String(percentage)
}

function valueIn({ field, typed }: ChangeDraft): string | null {
  if (field === 'name') return isBeerName(typed) ? keptBeerName(typed) : null
  if (field === 'alcoholByVolume') return percentageIn(typed)
  return typed === '' ? null : typed
}

export function writtenOn(beer: CollectedBeer, field: ChangeableField): string | null {
  const written = beer[field]
  return written === null ? null : String(written)
}

export function changeIn(draft: ChangeDraft): BeerChange | null {
  const value = valueIn(draft)
  return value === null ? null : { field: draft.field, value }
}

export const isAlreadyWritten = ({ field, value }: BeerChange, beer: CollectedBeer) =>
  value === writtenOn(beer, field)

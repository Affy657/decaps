import { isBeerName, keptBeerName } from '@/shared/domain/beer'
import { strengthIn } from '@/shared/domain/alcohol'
import type { CollectedBeer } from './collectedBeer'

export const CHANGEABLE_FIELDS = ['name', 'color', 'style', 'alcoholByVolume'] as const
export type ChangeableField = (typeof CHANGEABLE_FIELDS)[number]

export type BeerChange = { readonly field: ChangeableField; readonly value: string }
export type ChangeDraft = { readonly field: ChangeableField; readonly typed: string }

function percentageIn(typed: string): string | null {
  const percentage = strengthIn(typed.trim().replace(/%$/, ''))
  return percentage === null ? null : String(percentage)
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

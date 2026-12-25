import type { CatalogEntry } from '@/shared/api/client'

type MergeOrder = {
  readonly kept: CatalogEntry
  readonly duplicate: CatalogEntry
}

export function mergeOrder(first: CatalogEntry, second: CatalogEntry): MergeOrder {
  const keepsFirst =
    first.toCheck === second.toCheck ? first.memberCount >= second.memberCount : second.toCheck
  return keepsFirst ? { kept: first, duplicate: second } : { kept: second, duplicate: first }
}

const CONFIRMATION_AND_LAST_CHOICE = 2

type MergeEnd = {
  readonly isFromHere: boolean
  readonly isFirstGone: boolean
}

export function screensToLeave({ isFromHere, isFirstGone }: MergeEnd): number {
  const isBehindUseless = isFromHere || isFirstGone
  return CONFIRMATION_AND_LAST_CHOICE + (isBehindUseless ? 1 : 0)
}

import type { CatalogEntry } from '@/shared/api/client'
import type { MergeStart } from './adminPaths'

type MergeOrder = {
  readonly kept: CatalogEntry
  readonly duplicate: CatalogEntry
}

export function mergeOrder(first: CatalogEntry, second: CatalogEntry): MergeOrder {
  const keepsFirst =
    first.toCheck === second.toCheck ? first.memberCount >= second.memberCount : second.toCheck
  return keepsFirst ? { kept: first, duplicate: second } : { kept: second, duplicate: first }
}

const CONFIRMATION = 1

const CHOICES_BEHIND = { nothing: 2, beer: 1, lookAlike: 0 } as const satisfies Record<
  MergeStart,
  number
>

type MergeEnd = {
  readonly start: MergeStart
  readonly isFirstGone: boolean
}

export function screensToLeave({ start, isFirstGone }: MergeEnd): number {
  const isBehindUseless = start !== 'nothing' && isFirstGone
  return CONFIRMATION + CHOICES_BEHIND[start] + (isBehindUseless ? 1 : 0)
}

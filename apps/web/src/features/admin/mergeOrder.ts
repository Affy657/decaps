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

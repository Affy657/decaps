import { dataOf } from '@/shared/api/answers'
import { apiClient, type BeerSuggestion, type AdditionAnswer } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'

export type Addition = {
  readonly scanId: string
  readonly gtin: Gtin
  readonly photo: Blob
  readonly format: BeerFormat
  readonly beer: { readonly beerId: string } | { readonly name: string }
}

export function formOf(fields: Readonly<Record<string, string | Blob | null>>): FormData {
  const form = new FormData()
  for (const [field, value] of Object.entries(fields)) {
    if (value !== null) form.append(field, value)
  }
  return form
}

export async function searchBeers(search: string): Promise<readonly BeerSuggestion[]> {
  return dataOf(await apiClient.GET('/beers', { params: { query: { search } } }))
}

export async function addBeer({ beer, ...addition }: Addition): Promise<AdditionAnswer> {
  return dataOf(
    await apiClient.POST('/codes', {
      body: { ...addition, ...beer },
      bodySerializer: formOf,
    }),
  )
}

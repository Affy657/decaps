import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  fetchWithin,
  type BeerSuggestion,
  type AdditionAnswer,
} from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'

const PHOTO_WAIT_MS = 60_000
const LOOK_ALIKES_WAIT_MS = 5000

export type Addition = {
  readonly scanId: string
  readonly gtin: Gtin
  readonly photo: Blob
  readonly backPhoto: Blob | null
  readonly format: BeerFormat
  readonly beer: { readonly beerId: string } | { readonly name: string }
  readonly variant: string | null
  readonly alcoholByVolume: string | null
  readonly origin: string | null
}

export type UnknownExtra = Pick<Addition, 'gtin' | 'photo' | 'format'> & { readonly name: string }

export function formOf(fields: Readonly<Record<string, string | Blob | null>>): FormData {
  const form = new FormData()
  for (const [field, value] of Object.entries(fields)) {
    if (value !== null) form.append(field, value)
  }
  return form
}

const queryOf = (search: string, alcoholFree: boolean | null, code: Gtin) =>
  alcoholFree === null ? { search, code } : { search, alcoholFree, code }

export async function searchBeers(
  search: string,
  alcoholFree: boolean | null,
  code: Gtin,
): Promise<readonly BeerSuggestion[]> {
  const query = { ...queryOf(search, alcoholFree, code), wholeBrand: true }
  return dataOf(await apiClient.GET('/beers', { params: { query } }))
}

export async function findLookAlikes(
  name: string,
  alcoholFree: boolean | null,
  code: Gtin,
): Promise<readonly BeerSuggestion[]> {
  try {
    const query = queryOf(name, alcoholFree, code)
    const wait = fetchWithin(LOOK_ALIKES_WAIT_MS)
    return dataOf(await apiClient.GET('/beers', { params: { query }, fetch: wait }))
  } catch {
    return []
  }
}

export async function addBeer({ beer, ...addition }: Addition): Promise<AdditionAnswer> {
  return dataOf(
    await apiClient.POST('/codes', {
      body: { ...addition, ...beer },
      bodySerializer: formOf,
      fetch: fetchWithin(PHOTO_WAIT_MS),
    }),
  )
}

export async function addExtra(extra: UnknownExtra): Promise<AdditionAnswer> {
  const { gtin, name, format, photo } = extra
  return dataOf(
    await apiClient.POST('/me/extras', {
      body: { gtin, name, format, photo },
      bodySerializer: formOf,
      fetch: fetchWithin(PHOTO_WAIT_MS),
    }),
  )
}

export async function sendBeerPhoto(beer: string, format: BeerFormat, photo: Blob): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/me/collection/{beer}/formats/{format}/photo', {
      params: { path: { beer, format } },
      body: { photo },
      bodySerializer: formOf,
      fetch: fetchWithin(PHOTO_WAIT_MS),
    }),
  )
}

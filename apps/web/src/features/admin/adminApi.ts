import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type AdditionToCheck,
  type BeerCorrection,
  type CatalogEntry,
  type MemberAdditions,
} from '@/shared/api/client'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'

export async function readReviews(): Promise<readonly AdditionToCheck[]> {
  return dataOf(await apiClient.GET('/admin/reviews')).additions
}

export async function correctBeer(beer: string, correction: BeerCorrection): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/beers/{beer}', { params: { path: { beer } }, body: correction }),
  )
}

export async function correctFormat(
  { gtin, beer }: AdditionToCheck,
  format: BeerFormat,
): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/codes/{gtin}', {
      params: { path: { gtin } },
      body: { beer: beer.id, isPack: false, format, volumeCentiliters: volumeOf(format) },
    }),
  )
}

export async function approve(addition: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/additions/{addition}/approval', { params: { path: { addition } } }),
  )
}

export async function reject(addition: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/additions/{addition}/rejection', {
      params: { path: { addition } },
    }),
  )
}

export async function searchCatalog(search: string): Promise<readonly CatalogEntry[]> {
  return dataOf(await apiClient.GET('/admin/beers', { params: { query: { search } } }))
}

export async function merge(kept: string, duplicate: string): Promise<void> {
  checkAnswer(await apiClient.POST('/admin/beers/merge', { body: { kept, duplicate } }))
}

export async function readMemberAdditions(username: string): Promise<MemberAdditions> {
  return dataOf(
    await apiClient.GET('/admin/members/{username}/additions', { params: { path: { username } } }),
  )
}

export async function blockAdditions(username: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/members/{username}/addition-block', {
      params: { path: { username } },
    }),
  )
}

export async function unblockAdditions(username: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE('/admin/members/{username}/addition-block', {
      params: { path: { username } },
    }),
  )
}

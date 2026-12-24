import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type BeerCorrection,
  type CatalogEntry,
  type MemberAdditions,
  type Reviews,
  type ScannedBeer,
  type WholeEntry,
} from '@/shared/api/client'

export async function readReviews(): Promise<Reviews> {
  return dataOf(await apiClient.GET('/admin/reviews'))
}

export async function readEntry(beer: string): Promise<WholeEntry> {
  return dataOf(await apiClient.GET('/admin/beers/{beer}', { params: { path: { beer } } }))
}

export async function correctBeer(beer: string, correction: BeerCorrection): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/beers/{beer}', { params: { path: { beer } }, body: correction }),
  )
}

type DescribedCode = Pick<ScannedBeer, 'format' | 'volumeCentiliters'> & {
  readonly gtin: string
  readonly beer: string
  readonly isPack?: boolean
}

export async function correctCode({ gtin, isPack = false, ...code }: DescribedCode): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/codes/{gtin}', {
      params: { path: { gtin } },
      body: { ...code, isPack },
    }),
  )
}

export async function detachCode(gtin: string): Promise<void> {
  checkAnswer(await apiClient.DELETE('/admin/codes/{gtin}', { params: { path: { gtin } } }))
}

export async function giveCodeTo(beer: string, gtin: string): Promise<void> {
  const { format, volumeCentiliters } = dataOf(
    await apiClient.GET('/codes/{gtin}', { params: { path: { gtin } } }),
  )
  await correctCode({ gtin, beer, format, volumeCentiliters })
}

export async function approveClaim(claim: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/claims/{claim}/approval', { params: { path: { claim } } }),
  )
}

export async function rejectClaim(claim: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/claims/{claim}/rejection', { params: { path: { claim } } }),
  )
}

export async function approveChange(changeRequest: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/change-requests/{changeRequest}/approval', {
      params: { path: { changeRequest } },
    }),
  )
}

export async function rejectChange(changeRequest: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/change-requests/{changeRequest}/rejection', {
      params: { path: { changeRequest } },
    }),
  )
}

export async function approveReport(report: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/reports/{report}/approval', { params: { path: { report } } }),
  )
}

export async function rejectReport(report: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/reports/{report}/rejection', { params: { path: { report } } }),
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

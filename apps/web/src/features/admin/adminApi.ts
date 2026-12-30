import { checkAnswer, dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type BeerCorrection,
  type BeerField,
  type BeerInfoChange,
  type BreweryDescription,
  type BreweryEntry,
  type CatalogEntry,
  type CatalogGaps,
  type ClaimToCheck,
  type ExtraLabel,
  type MemberAdditions,
  type NewEntry,
  type Reviews,
  type ScannedBeer,
  type StrikeBody,
  type StrikeReason,
  type Usage,
  type WholeEntry,
} from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'

export async function readReviews(): Promise<Reviews> {
  return dataOf(await apiClient.GET('/admin/reviews'))
}

export async function readCatalogGaps(): Promise<CatalogGaps> {
  return dataOf(await apiClient.GET('/admin/catalog-gaps'))
}

export async function readUsage(): Promise<Usage> {
  return dataOf(await apiClient.GET('/admin/usage'))
}

export async function readEntry(beer: string): Promise<WholeEntry> {
  return dataOf(await apiClient.GET('/admin/beers/{beer}', { params: { path: { beer } } }))
}

export async function correctBeer(beer: string, correction: BeerCorrection): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/beers/{beer}', { params: { path: { beer } }, body: correction }),
  )
}

export async function createBeer(entry: NewEntry): Promise<void> {
  checkAnswer(await apiClient.POST('/admin/beers', { body: entry }))
}

export async function deleteBeer(beer: string): Promise<void> {
  checkAnswer(await apiClient.DELETE('/admin/beers/{beer}', { params: { path: { beer } } }))
}

export async function readBreweries(): Promise<readonly BreweryEntry[]> {
  return dataOf(await apiClient.GET('/admin/breweries'))
}

export async function saveBrewery(brewery: string, body: BreweryDescription): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/breweries/{brewery}', { params: { path: { brewery } }, body }),
  )
}

export async function removeBreweryLogo(brewery: string): Promise<void> {
  checkAnswer(
    await apiClient.DELETE('/admin/breweries/{brewery}/logo', { params: { path: { brewery } } }),
  )
}

export async function informBeer(beer: string, body: BeerInfoChange): Promise<void> {
  checkAnswer(await apiClient.PUT('/admin/beers/{beer}/info', { params: { path: { beer } }, body }))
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

export async function replaceCode(misread: string, right: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/codes/{gtin}/replacement', {
      params: { path: { gtin: misread } },
      body: { gtin: right },
    }),
  )
}

export async function moveCode(
  gtin: string,
  beer: string,
  newBeer?: BeerCorrection,
): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/codes/{gtin}/beer', {
      params: { path: { gtin } },
      body: { beer, ...(newBeer !== undefined && { newBeer }) },
    }),
  )
}

export async function giveCodeTo(
  beer: string,
  { gtin, disputed }: Pick<ClaimToCheck, 'gtin' | 'disputed'>,
): Promise<void> {
  const { codes } = await readEntry(disputed.id)
  const code = codes.find((candidate) => candidate.gtin === gtin)
  if (code === undefined) throw new ApiError(404)
  await correctCode({ ...code, beer })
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

export async function approveChange(changeRequest: string, fields: BeerField[]): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/change-requests/{changeRequest}/approval', {
      params: { path: { changeRequest } },
      body: { fields },
    }),
  )
}

export async function rejectChange(
  changeRequest: string,
  strike: StrikeReason | null,
): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/change-requests/{changeRequest}/rejection', {
      params: { path: { changeRequest } },
      body: { strike },
    }),
  )
}

export async function approveReport(report: string, strike: StrikeReason | null): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/reports/{report}/approval', {
      params: { path: { report } },
      body: { strike },
    }),
  )
}

export async function rejectReport(report: string, isAbusive: boolean): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/reports/{report}/rejection', {
      params: { path: { report } },
      body: { isAbusive },
    }),
  )
}

export async function handleFeedback(feedback: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/feedback/{feedback}/handling', { params: { path: { feedback } } }),
  )
}

export async function approveExtra(extraAddition: string, label: ExtraLabel): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/extra-additions/{extraAddition}/approval', {
      params: { path: { extraAddition } },
      body: label,
    }),
  )
}

export async function rejectExtra(
  extraAddition: string,
  strike: StrikeReason | null,
): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/extra-additions/{extraAddition}/rejection', {
      params: { path: { extraAddition } },
      body: { strike },
    }),
  )
}

export async function approve(addition: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/additions/{addition}/approval', { params: { path: { addition } } }),
  )
}

export async function reject(addition: string, strike: StrikeReason | null): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/admin/additions/{addition}/rejection', {
      params: { path: { addition } },
      body: { strike },
    }),
  )
}

export async function readCatalog(): Promise<readonly CatalogEntry[]> {
  return dataOf(await apiClient.GET('/admin/beers'))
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

const STRIKE_PATH = '/admin/members/{username}/strikes/{strike}'

export async function giveStrike(
  username: string,
  strike: string,
  offence: StrikeBody,
): Promise<void> {
  checkAnswer(
    await apiClient.PUT(STRIKE_PATH, { params: { path: { username, strike } }, body: offence }),
  )
}

export async function takeBackStrike(username: string, strike: string): Promise<void> {
  checkAnswer(await apiClient.DELETE(STRIKE_PATH, { params: { path: { username, strike } } }))
}

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  AdditionToCheck,
  BeerCorrection,
  BeerField,
  BeerInfoChange,
  BreweryDescription,
  CatalogEntry,
  ClaimToCheck,
  ExtraLabel,
  NewEntry,
  Reviews,
  StrikeBody,
  StrikeReason,
} from '@/shared/api/client'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import {
  approve,
  approveChange,
  approveClaim,
  approveExtra,
  approveReport,
  blockAdditions,
  correctBeer,
  correctCode,
  createBeer,
  deleteBeer,
  detachCode,
  giveCodeTo,
  giveStrike,
  handleFeedback,
  informBeer,
  merge,
  moveCode,
  readBreweries,
  readCatalog,
  readCatalogGaps,
  readEntry,
  readMemberAdditions,
  readReviews,
  readUsage,
  reject,
  rejectChange,
  rejectClaim,
  rejectExtra,
  rejectReport,
  replaceCode,
  removeBreweryLogo,
  saveBrewery,
  searchCatalog,
  takeBackStrike,
  unblockAdditions,
} from './adminApi'
import { replaceCatalogPhoto, replaceExtraPhoto } from './photoApi'
import { useWithRecentProof } from './recentProof'

const ADMIN_KEY = ['admin']
const SHORTEST_NAME = 2

export type ChosenBeer = Pick<CatalogEntry, 'id' | 'name'>

export type CheckedAddition = {
  readonly correction: BeerCorrection | null
  readonly format: BeerFormat | null
}

export const isSearchable = (name: string) => name.length >= SHORTEST_NAME

export function useReviews(enabled = true) {
  return useQuery({ queryKey: [...ADMIN_KEY, 'reviews'], queryFn: readReviews, enabled })
}

export function useCatalogGaps() {
  return useQuery({ queryKey: [...ADMIN_KEY, 'gaps'], queryFn: readCatalogGaps })
}

export function useUsage() {
  return useQuery({ queryKey: [...ADMIN_KEY, 'usage'], queryFn: readUsage })
}

export const countReviews = (reviews: Reviews) => {
  const { additions, extras, claims, changeRequests, reports, feedback } = reviews
  return [additions, extras, claims, changeRequests, reports, feedback].flat().length
}

export function useCatalog() {
  return useQuery({ queryKey: [...ADMIN_KEY, 'catalog'], queryFn: readCatalog })
}

export function useCatalogSearch(name: string) {
  return useQuery({
    queryKey: [...ADMIN_KEY, 'catalog', name],
    queryFn: () => searchCatalog(name),
    enabled: isSearchable(name),
    placeholderData: keepPreviousData,
  })
}

export function useEntry(beer: string) {
  return useQuery({ queryKey: [...ADMIN_KEY, 'entry', beer], queryFn: () => readEntry(beer) })
}

export function useChosenEntries(beers: readonly ChosenBeer[]) {
  const entryOf = async ({ id, name }: ChosenBeer) =>
    (await searchCatalog(name)).find((entry) => entry.id === id)
  return useQuery({
    queryKey: [...ADMIN_KEY, 'chosen', ...beers.map(({ id }) => id)],
    queryFn: () => Promise.all(beers.map(entryOf)),
  })
}

export function useMemberAdditions(username: string) {
  return useQuery({
    queryKey: [...ADMIN_KEY, 'members', username],
    queryFn: () => readMemberAdditions(username),
  })
}

function useReviewChange<Change>(change: (facts: Change) => Promise<void>) {
  const queryClient = useQueryClient()
  const withRecentProof = useWithRecentProof()
  return useMutation({
    networkMode: 'always',
    mutationFn: withRecentProof(change),
    onSuccess: () => {
      void queryClient.invalidateQueries()
    },
  })
}

export function useApprove(addition: AdditionToCheck) {
  return useReviewChange(async ({ correction, format }: CheckedAddition) => {
    if (correction !== null) await correctBeer(addition.beer.id, correction)
    if (format !== null && format !== addition.beer.format) {
      const { beer, gtin } = addition
      await correctCode({ gtin, beer: beer.id, format, volumeCentiliters: volumeOf(format) })
    }
    await approve(addition.id)
  })
}

export function useCorrectBeer(beer: string) {
  return useReviewChange((correction: BeerCorrection) => correctBeer(beer, correction))
}

export function useBreweries() {
  return useQuery({ queryKey: [...ADMIN_KEY, 'breweries'], queryFn: readBreweries })
}

export function useSaveBrewery(brewery: string) {
  return useReviewChange((described: BreweryDescription) => saveBrewery(brewery, described))
}

export function useRemoveBreweryLogo(brewery: string) {
  return useReviewChange(() => removeBreweryLogo(brewery))
}

export function useInformBeer(beer: string) {
  return useReviewChange((info: BeerInfoChange) => informBeer(beer, info))
}

export function useDeleteBeer(beer: string) {
  return useReviewChange(() => deleteBeer(beer))
}

export function useReplacePhoto(beer: string, format: BeerFormat) {
  return useReviewChange((photo: File) => replaceCatalogPhoto(beer, format, photo))
}

export type CodeUse = BeerFormat | 'pack' | null

export function useCorrectCode(beer: string, gtin: string) {
  return useReviewChange((use: CodeUse) => {
    const isPack = use === 'pack'
    const format = isPack ? null : use
    const volumeCentiliters = format === null ? null : volumeOf(format)
    return correctCode({ gtin, beer, isPack, format, volumeCentiliters })
  })
}

export function useDetachCode(gtin: string) {
  return useReviewChange(() => detachCode(gtin))
}

export function useReplaceCode(misread: string) {
  return useReviewChange((right: string) => replaceCode(misread, right))
}

export function useMoveCode(gtin: string) {
  return useReviewChange((beer: string) => moveCode(gtin, beer))
}

export type DescribedEntry = Pick<NewEntry, 'beer'> & {
  readonly code: { readonly gtin: string; readonly format: BeerFormat | null } | null
}

export function useCreateBeer(id: string, moved: string | null) {
  return useReviewChange(({ beer, code }: DescribedEntry) => {
    if (moved !== null) return moveCode(moved, id, beer)
    if (code === null) return createBeer({ id, beer, code })
    const { gtin, format } = code
    const volumeCentiliters = format === null ? null : volumeOf(format)
    return createBeer({ id, beer, code: { gtin, format, volumeCentiliters } })
  })
}

export function useReject(addition: AdditionToCheck) {
  return useReviewChange((strike: StrikeReason | null) => reject(addition.id, strike))
}

export function useApproveExtra(extraAddition: string) {
  return useReviewChange((label: ExtraLabel) => approveExtra(extraAddition, label))
}

export function useRejectExtra(extraAddition: string) {
  return useReviewChange((strike: StrikeReason | null) => rejectExtra(extraAddition, strike))
}

export function useReplaceExtraPhoto(extra: string) {
  return useReviewChange((photo: File) => replaceExtraPhoto(extra, photo))
}

export function useApproveClaim(claim: ClaimToCheck) {
  return useReviewChange(async (chosenBeer: string | null) => {
    if (chosenBeer !== null) await giveCodeTo(chosenBeer, claim)
    await approveClaim(claim.id)
  })
}

export function useRejectClaim(claim: string) {
  return useReviewChange(() => rejectClaim(claim))
}

export function useApproveChange(change: string) {
  return useReviewChange((accepted: BeerField[]) => approveChange(change, accepted))
}

export function useRejectChange(change: string) {
  return useReviewChange((strike: StrikeReason | null) => rejectChange(change, strike))
}

export function useApproveReport(report: string) {
  return useReviewChange((strike: StrikeReason | null) => approveReport(report, strike))
}

export function useRejectReport(report: string) {
  return useReviewChange((isAbusive: boolean) => rejectReport(report, isAbusive))
}

export function useHandleFeedback(feedback: string) {
  return useReviewChange(() => handleFeedback(feedback))
}

type MergedBeers = {
  readonly kept: string
  readonly duplicate: string
}

export function useMerge() {
  return useReviewChange(({ kept, duplicate }: MergedBeers) => merge(kept, duplicate))
}

function useMemberChange<Change>(change: (facts: Change) => Promise<void>) {
  const queryClient = useQueryClient()
  const withRecentProof = useWithRecentProof()
  return useMutation({
    networkMode: 'always',
    mutationFn: withRecentProof(change),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
  })
}

export function useAdditionBlock(username: string) {
  return useMemberChange((blocked: boolean) =>
    blocked ? blockAdditions(username) : unblockAdditions(username),
  )
}

type GivenStrike = Required<StrikeBody> & { readonly strike: string }

export function useGiveStrike(username: string) {
  return useMemberChange(({ strike, ...offence }: GivenStrike) =>
    giveStrike(username, strike, offence),
  )
}

export function useTakeBackStrike(username: string) {
  return useMemberChange((strike: string) => takeBackStrike(username, strike))
}

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  AdditionToCheck,
  BeerCorrection,
  CatalogEntry,
  ClaimToCheck,
  Reviews,
} from '@/shared/api/client'
import { volumeOf, type BeerFormat } from '@/shared/domain/format'
import {
  approve,
  approveChange,
  approveClaim,
  blockAdditions,
  correctBeer,
  correctCode,
  giveCodeTo,
  merge,
  readMemberAdditions,
  readReviews,
  reject,
  rejectChange,
  rejectClaim,
  searchCatalog,
  unblockAdditions,
} from './adminApi'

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

export const countReviews = ({ additions, claims, changeRequests }: Reviews) =>
  additions.length + claims.length + changeRequests.length

export function useCatalogSearch(name: string) {
  return useQuery({
    queryKey: [...ADMIN_KEY, 'catalog', name],
    queryFn: () => searchCatalog(name),
    enabled: isSearchable(name),
    placeholderData: keepPreviousData,
  })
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

function useCatalogChange<Change>(change: (facts: Change) => Promise<void>) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: change,
    onSuccess: () => {
      void queryClient.invalidateQueries()
    },
  })
}

export function useApprove(addition: AdditionToCheck) {
  return useCatalogChange(async ({ correction, format }: CheckedAddition) => {
    if (correction !== null) await correctBeer(addition.beer.id, correction)
    if (format !== null && format !== addition.beer.format) {
      const { beer, gtin } = addition
      await correctCode({ gtin, beer: beer.id, format, volumeCentiliters: volumeOf(format) })
    }
    await approve(addition.id)
  })
}

export function useReject(addition: AdditionToCheck) {
  return useCatalogChange(() => reject(addition.id))
}

export function useApproveClaim(claim: ClaimToCheck) {
  return useCatalogChange(async (chosenBeer: string | null) => {
    if (chosenBeer !== null) await giveCodeTo(chosenBeer, claim)
    await approveClaim(claim.id)
  })
}

export function useRejectClaim(claim: string) {
  return useCatalogChange(() => rejectClaim(claim))
}

export function useApproveChange(change: string) {
  return useCatalogChange(() => approveChange(change))
}

export function useRejectChange(change: string) {
  return useCatalogChange(() => rejectChange(change))
}

type MergedBeers = {
  readonly kept: string
  readonly duplicate: string
}

export function useMerge() {
  return useCatalogChange(({ kept, duplicate }: MergedBeers) => merge(kept, duplicate))
}

export function useAdditionBlock(username: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: (blocked: boolean) =>
      blocked ? blockAdditions(username) : unblockAdditions(username),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ADMIN_KEY }),
  })
}

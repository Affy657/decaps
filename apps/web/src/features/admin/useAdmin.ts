import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AdditionToCheck, BeerCorrection, CatalogEntry } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import {
  approve,
  blockAdditions,
  correctBeer,
  correctFormat,
  merge,
  readMemberAdditions,
  readReviews,
  reject,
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

export function useCatalogSearch(name: string) {
  return useQuery({
    queryKey: [...ADMIN_KEY, 'catalog', name],
    queryFn: () => searchCatalog(name),
    enabled: isSearchable(name),
    placeholderData: keepPreviousData,
  })
}

export function useChosenEntries(beer: ChosenBeer, other: ChosenBeer) {
  const entryOf = async ({ id, name }: ChosenBeer) =>
    (await searchCatalog(name)).find((entry) => entry.id === id)
  return useQuery({
    queryKey: [...ADMIN_KEY, 'chosen', beer.id, other.id],
    queryFn: () => Promise.all([entryOf(beer), entryOf(other)]),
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
    if (format !== null && format !== addition.beer.format) await correctFormat(addition, format)
    await approve(addition.id)
  })
}

export function useReject(addition: AdditionToCheck) {
  return useCatalogChange(() => reject(addition.id))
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

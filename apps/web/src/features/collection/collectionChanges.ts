import {
  useMutation,
  useMutationState,
  useQueryClient,
  type MutationState,
  type QueryClient,
} from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { ApiError } from '@/shared/api/errors'
import type { BeerFormat } from '@/shared/domain/format'
import type { Rating } from '@/shared/domain/rating'
import type { Taste } from '@/shared/domain/taste'
import type { CollectedBeer } from './collectedBeer'
import { readBeerAgain } from './useBeer'
import { readAgain, show, withOpinion, withoutRemoved, withReturned } from './collectionCache'
import { changeCopiedCollection } from './copiedCollection'

const CHANGE_KEY = ['collectionChange']

type RatingChange = { readonly part: 'rating'; readonly value: Rating | null }
type LikeChange = { readonly part: 'liked'; readonly value: boolean }
type TasteChange = { readonly part: 'taste'; readonly value: Taste }
type RemovalChange = {
  readonly part: 'removed'
  readonly value: boolean
  readonly format: BeerFormat | null
  readonly levelBefore: number | null
}
type Sent = { readonly beer: CollectedBeer; readonly isRepeated: boolean }
export type Removal = Sent & RemovalChange
export type Change = (Sent & (RatingChange | LikeChange | TasteChange)) | Removal
export type Attempt = Pick<MutationState, 'status' | 'isPaused' | 'submittedAt' | 'error'> & {
  readonly change: Change
}

const isChange = (value: unknown): value is Change =>
  typeof value === 'object' && value !== null && 'beer' in value && 'part' in value

const NOT_FOUND = 404

export const hasLeftCollection = (error: Error | null) =>
  error instanceof ApiError && error.status === NOT_FOUND

const isRemoval = (change: Change) => change.part === 'removed'

export const isWholeRemoval = (change: Change) =>
  change.part === 'removed' && change.value && change.format === null

export const isSameSubject = (one: Change, other: Change) =>
  one.beer.id === other.beer.id &&
  one.part === other.part &&
  (one.part === 'removed' ? one.format : null) === (other.part === 'removed' ? other.format : null)

function sendRating(beer: string, { value }: RatingChange) {
  const params = { path: { beer } }
  return value === null
    ? apiClient.DELETE('/me/collection/{beer}/rating', { params })
    : apiClient.PUT('/me/collection/{beer}/rating', { params, body: { rating: value } })
}

function sendLike(beer: string, { value }: LikeChange) {
  const params = { path: { beer } }
  return value
    ? apiClient.PUT('/me/collection/{beer}/like', { params })
    : apiClient.DELETE('/me/collection/{beer}/like', { params })
}

function sendTaste(beer: string, { value }: TasteChange) {
  return apiClient.PUT('/me/collection/{beer}/taste', { params: { path: { beer } }, body: value })
}

function sendRemoval(beer: string, { value, format }: RemovalChange) {
  if (format === null) {
    const params = { path: { beer } }
    return value
      ? apiClient.DELETE('/me/collection/{beer}', { params })
      : apiClient.POST('/me/collection/{beer}/restore', { params })
  }
  const params = { path: { beer, format } }
  return value
    ? apiClient.DELETE('/me/collection/{beer}/formats/{format}', { params })
    : apiClient.POST('/me/collection/{beer}/formats/{format}/restore', { params })
}

async function send({ beer, ...change }: Change): Promise<void> {
  if (change.part === 'rating') checkAnswer(await sendRating(beer.id, change))
  if (change.part === 'liked') checkAnswer(await sendLike(beer.id, change))
  if (change.part === 'taste') checkAnswer(await sendTaste(beer.id, change))
  if (change.part === 'removed') checkAnswer(await sendRemoval(beer.id, change))
}

function updateFor({ beer, ...change }: Change) {
  if (change.part !== 'removed') return withOpinion(beer.id, { [change.part]: change.value })
  const removal = change.value ? withoutRemoved : withReturned
  return removal(beer, change.format)
}

async function showChange(queryClient: QueryClient, change: Change): Promise<void> {
  const { hasStoppedReading } = await show(queryClient, updateFor(change))
  if (hasStoppedReading && !isRemoval(change)) void readAgain(queryClient)
}

export function useChangeCollection() {
  const queryClient = useQueryClient()
  const countPending = (isCounted: (change: Change) => boolean) =>
    queryClient.isMutating({
      mutationKey: CHANGE_KEY,
      predicate: ({ state: { variables } }) => isChange(variables) && isCounted(variables),
    })
  const isLast = (change: Change) => countPending((other) => isSameSubject(other, change)) === 1
  const { mutate } = useMutation({
    mutationKey: CHANGE_KEY,
    scope: { id: 'collection' },
    gcTime: Infinity,
    mutationFn: send,
    onMutate: (change) => showChange(queryClient, change),
    onSuccess: async (_, change) => {
      changeCopiedCollection(updateFor(change))
      if (!isLast(change)) return
      await showChange(queryClient, change)
      void readBeerAgain(queryClient, change.beer.id)
    },
    onError: async (error, change) => {
      if (hasLeftCollection(error)) {
        void readAgain(queryClient)
        return
      }
      if (isRemoval(change) && isLast(change)) {
        await showChange(queryClient, { ...change, value: !change.value })
      }
    },
    onSettled: (_data, _error, change) => {
      if (isRemoval(change) && countPending(isRemoval) === 1) void readAgain(queryClient)
    },
  })
  return mutate
}

const attemptsIn = (states: readonly MutationState[]): readonly Attempt[] =>
  states.flatMap(({ status, isPaused, submittedAt, error, variables }) =>
    isChange(variables) ? [{ status, isPaused, submittedAt, error, change: variables }] : [],
  )

export function readAttempts(queryClient: QueryClient): readonly Attempt[] {
  const mutations = queryClient.getMutationCache().findAll({ mutationKey: CHANGE_KEY })
  return attemptsIn(mutations.map(({ state }) => state))
}

export function useAttempts(): readonly Attempt[] {
  return attemptsIn(useMutationState({ filters: { mutationKey: CHANGE_KEY } }))
}

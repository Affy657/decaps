import {
  useMutation,
  useMutationState,
  useQueryClient,
  type MutationState,
  type QueryClient,
} from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import type { Rating } from '@/shared/domain/rating'
import type { CollectedBeer } from './collectedBeer'
import { changeOpinion, giveBack, readAgain, removeFromCollection } from './collectionCache'

const CHANGE_KEY = ['collectionChange']

type RatingChange = { readonly part: 'rating'; readonly value: Rating | null }
type LikeChange = { readonly part: 'liked'; readonly value: boolean }
type RemovalChange = {
  readonly part: 'removed'
  readonly value: boolean
  readonly format: BeerFormat | null
}
export type Change = { readonly beer: CollectedBeer; readonly isRepeated: boolean } & (
  RatingChange | LikeChange | RemovalChange
)
export type Attempt = Pick<MutationState, 'status' | 'isPaused' | 'submittedAt'> & {
  readonly change: Change
}

const isChange = (value: unknown): value is Change =>
  typeof value === 'object' && value !== null && 'beer' in value && 'part' in value

const isRemoval = (value: unknown) => isChange(value) && value.part === 'removed'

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
  if (change.part === 'removed') checkAnswer(await sendRemoval(beer.id, change))
}

function show(queryClient: QueryClient, { beer, ...change }: Change): Promise<void> {
  if (change.part !== 'removed') {
    return changeOpinion(queryClient, beer.id, { [change.part]: change.value })
  }
  const showRemoval = change.value ? removeFromCollection : giveBack
  return showRemoval(queryClient, beer, change.format)
}

export function useChangeCollection() {
  const queryClient = useQueryClient()
  const isLastRemoval = () =>
    queryClient.isMutating({
      mutationKey: CHANGE_KEY,
      predicate: ({ state }) => isRemoval(state.variables),
    }) === 1
  const { mutate } = useMutation({
    mutationKey: CHANGE_KEY,
    scope: { id: 'collection' },
    gcTime: Infinity,
    mutationFn: send,
    onMutate: (change) => show(queryClient, change),
    onSuccess: (_, change) => show(queryClient, change),
    onSettled: (_data, _error, change) => {
      if (isRemoval(change) && isLastRemoval()) void readAgain(queryClient)
    },
  })
  return mutate
}

export function useAttempts(): readonly Attempt[] {
  const states = useMutationState({ filters: { mutationKey: CHANGE_KEY } })
  return states.flatMap(({ status, isPaused, submittedAt, variables }) =>
    isChange(variables) ? [{ status, isPaused, submittedAt, change: variables }] : [],
  )
}

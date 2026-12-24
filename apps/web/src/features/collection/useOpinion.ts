import {
  useMutation,
  useMutationState,
  useQueryClient,
  type MutationState,
} from '@tanstack/react-query'
import { useState } from 'react'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { Rating } from '@/shared/domain/rating'
import type { CollectedBeer } from './collectedBeer'
import { changeOpinion, type Opinion } from './collectionCache'

const OPINION_KEY = ['opinion']

type Change = { readonly beer: string; readonly isRepeated: boolean } & (
  | { readonly part: 'rating'; readonly value: Rating | null }
  | { readonly part: 'liked'; readonly value: boolean }
)

const isChange = (value: unknown): value is Change =>
  typeof value === 'object' && value !== null && 'beer' in value && 'part' in value

async function saveRating(beer: string, rating: Rating | null): Promise<void> {
  const params = { path: { beer } }
  checkAnswer(
    rating === null
      ? await apiClient.DELETE('/me/collection/{beer}/rating', { params })
      : await apiClient.PUT('/me/collection/{beer}/rating', { params, body: { rating } }),
  )
}

async function saveLike(beer: string, liked: boolean): Promise<void> {
  const params = { path: { beer } }
  checkAnswer(
    liked
      ? await apiClient.PUT('/me/collection/{beer}/like', { params })
      : await apiClient.DELETE('/me/collection/{beer}/like', { params }),
  )
}

function useSaveOpinion() {
  const queryClient = useQueryClient()
  const show = ({ beer, part, value }: Change) =>
    changeOpinion(queryClient, beer, { [part]: value })
  const { mutate } = useMutation({
    mutationKey: OPINION_KEY,
    scope: { id: 'opinion' },
    gcTime: Infinity,
    mutationFn: ({ beer, ...change }: Change) =>
      change.part === 'rating' ? saveRating(beer, change.value) : saveLike(beer, change.value),
    onMutate: show,
    onSuccess: (_, change) => show(change),
  })
  return mutate
}

export function useOpinion(beer: CollectedBeer) {
  const save = useSaveOpinion()
  const [changed, setChanged] = useState<Partial<Opinion>>({})
  const { rating, liked } = { rating: beer.rating, liked: beer.liked, ...changed }
  const change = { beer: beer.id, isRepeated: false }

  return {
    rating,
    liked,
    rate: (value: Rating | null) => {
      setChanged((last) => ({ ...last, rating: value }))
      save({ ...change, part: 'rating', value })
    },
    toggleLike: () => {
      setChanged((last) => ({ ...last, liked: !liked }))
      save({ ...change, part: 'liked', value: !liked })
    },
  }
}

type Attempt = Pick<MutationState, 'status' | 'isPaused'> & { readonly change: Change }

const isBeingSent = ({ status, isPaused }: Attempt) => status === 'pending' && !isPaused

function isUnsaved({ status, change }: Attempt, isOneBeingSent: boolean): boolean {
  if (status === 'error') return true
  return status === 'pending' && (change.isRepeated || !isOneBeingSent)
}

function lastAttempts(attempts: readonly Attempt[]): readonly Attempt[] {
  const last = new Map(
    attempts.map((attempt) => [`${attempt.change.beer} ${attempt.change.part}`, attempt]),
  )
  return [...last.values()]
}

export function useUnsavedOpinion() {
  const save = useSaveOpinion()
  const states = useMutationState({ filters: { mutationKey: OPINION_KEY } })
  const attempts = states.flatMap(({ status, isPaused, variables }) =>
    isChange(variables) ? [{ status, isPaused, change: variables }] : [],
  )
  const isOneBeingSent = attempts.some(isBeingSent)
  const unsaved = lastAttempts(attempts).find((attempt) => isUnsaved(attempt, isOneBeingSent))
  if (unsaved === undefined) return null
  const { status, change } = unsaved
  return {
    part: change.part,
    isSaving: status === 'pending',
    saveAgain: () => save({ ...change, isRepeated: true }),
  }
}

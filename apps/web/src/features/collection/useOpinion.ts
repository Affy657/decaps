import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { Rating } from '@/shared/domain/rating'
import type { CollectedBeer } from './collectedBeer'
import { changeOpinion, type Opinion } from './collectionCache'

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

type Change<Value> = { readonly value: Value }

type SavedPart<Value> = {
  readonly part: keyof Opinion
  readonly current: Value
  readonly save: (beer: string, value: Value) => Promise<void>
}

function useSaved<Value extends Opinion[keyof Opinion]>(
  beerId: string,
  { part, current, save }: SavedPart<Value>,
) {
  const queryClient = useQueryClient()
  const { mutate, variables, isError } = useMutation({
    networkMode: 'always',
    scope: { id: `${beerId} ${part}` },
    mutationFn: ({ value }: Change<Value>) => save(beerId, value),
    onSuccess: (_, { value }) => changeOpinion(queryClient, beerId, { [part]: value }),
  })
  const { value } = variables ?? { value: current }
  const change = (next: Value) => mutate({ value: next })
  return { value, isUnsaved: isError, change, saveAgain: () => change(value) }
}

export function useOpinion(beer: CollectedBeer) {
  const rating = useSaved<Rating | null>(beer.id, {
    part: 'rating',
    current: beer.rating,
    save: saveRating,
  })
  const like = useSaved(beer.id, { part: 'liked', current: beer.liked, save: saveLike })
  const failed = [
    { part: 'rating' as const, ...rating },
    { part: 'like' as const, ...like },
  ].find(({ isUnsaved }) => isUnsaved)

  return {
    rating: rating.value,
    liked: like.value,
    rate: rating.change,
    toggleLike: () => like.change(!like.value),
    unsaved: failed?.part ?? null,
    saveAgain: () => failed?.saveAgain(),
  }
}

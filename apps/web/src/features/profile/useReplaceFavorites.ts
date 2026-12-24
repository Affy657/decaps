import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeFavorites } from '@/features/collection/collectionCache'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'

async function replaceFavorites(beers: readonly string[]): Promise<void> {
  checkAnswer(await apiClient.PUT('/me/favorites', { body: { beers: [...beers] } }))
}

export function useReplaceFavorites() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: replaceFavorites,
    onSuccess: (_, beers) => changeFavorites(queryClient, beers),
  })
}

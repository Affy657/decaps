import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeFavorites, type Favorite } from '@/features/collection/collectionCache'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'

async function replaceFavorites(favorites: readonly Favorite[]): Promise<void> {
  const beers = favorites.map(({ beer }) => beer)
  checkAnswer(await apiClient.PUT('/me/favorites', { body: { beers, formats: [...favorites] } }))
}

export function useReplaceFavorites() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: replaceFavorites,
    onSuccess: (_, favorites) => changeFavorites(queryClient, favorites),
  })
}

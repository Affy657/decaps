import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { BeerChange } from './beerChange'
import { stopAwaiting } from './collectionCache'

export function useSuggestChange(beer: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (corrections: BeerChange[]) =>
      checkAnswer(
        await apiClient.POST('/beers/{beer}/change-requests', {
          params: { path: { beer } },
          body: { corrections },
        }),
      ),
    onSuccess: (_, corrections) => {
      void stopAwaiting(
        queryClient,
        beer,
        corrections.map(({ field }) => field),
      )
    },
  })
}

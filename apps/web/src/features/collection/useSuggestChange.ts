import { useMutation } from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { BeerChange } from './beerChange'

export function useSuggestChange(beer: string) {
  return useMutation({
    networkMode: 'always',
    mutationFn: async (corrections: BeerChange[]) =>
      checkAnswer(
        await apiClient.POST('/beers/{beer}/change-requests', {
          params: { path: { beer } },
          body: { corrections },
        }),
      ),
  })
}

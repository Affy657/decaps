import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readAgain } from '@/features/collection/collectionCache'
import type { Addition } from '@/features/identify/additionApi'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'

export function useDispute(gtin: Gtin) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (rightBeer: Addition['beer']) =>
      checkAnswer(
        await apiClient.POST('/codes/{gtin}/claims', {
          params: { path: { gtin } },
          body: rightBeer,
        }),
      ),
    onSuccess: () => void readAgain(queryClient),
  })
}

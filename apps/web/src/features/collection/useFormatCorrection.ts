import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checkAnswer } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { BeerFormat } from '@/shared/domain/format'
import { readAgain } from './collectionCache'

export function useFormatCorrection(code: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (format: BeerFormat) =>
      checkAnswer(
        await apiClient.PUT('/codes/{gtin}/format', {
          params: { path: { gtin: code } },
          body: { format },
        }),
      ),
    onSuccess: () => readAgain(queryClient),
  })
}

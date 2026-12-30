import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readAgain } from '@/features/collection/collectionCache'
import type { Addition } from '@/features/identify/additionApi'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'

export class AdditionLimitError extends Error {
  readonly waitSeconds: number

  constructor(waitSeconds: number) {
    super(`No addition before ${waitSeconds} seconds`)
    this.name = 'AdditionLimitError'
    this.waitSeconds = waitSeconds
  }
}

async function addDisputed(gtin: Gtin): Promise<void> {
  const body = { scanId: crypto.randomUUID(), gtin, format: null }
  const answer = dataOf(await apiClient.POST('/me/scans', { body }))
  if (answer.outcome === 'limitReached') throw new AdditionLimitError(answer.waitSeconds)
}

export function useDispute(gtin: Gtin, isOwned: boolean) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (rightBeer: Addition['beer']) => {
      if (!isOwned) await addDisputed(gtin)
      checkAnswer(
        await apiClient.POST('/codes/{gtin}/claims', {
          params: { path: { gtin } },
          body: rightBeer,
        }),
      )
    },
    onSettled: () => void readAgain(queryClient),
  })
}

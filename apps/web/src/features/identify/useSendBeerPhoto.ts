import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readAgain } from '@/features/collection/collectionCache'
import type { BeerFormat } from '@/shared/domain/format'
import { sendBeerPhoto } from './additionApi'

export function useSendBeerPhoto(beer: string, format: BeerFormat) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (photo: Blob) => sendBeerPhoto(beer, format, photo),
    onSuccess: () => void readAgain(queryClient),
  })
}

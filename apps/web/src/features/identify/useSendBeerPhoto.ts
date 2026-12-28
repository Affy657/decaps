import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readAgain } from '@/features/collection/collectionCache'
import { sendBeerPhoto } from './additionApi'

export function useSendBeerPhoto(beer: string) {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: async (photo: Blob) => sendBeerPhoto(beer, photo),
    onSuccess: () => void readAgain(queryClient),
  })
}

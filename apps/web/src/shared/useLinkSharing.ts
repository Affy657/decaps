import { useMutation } from '@tanstack/react-query'
import { vibrate } from './feedback/vibrations'

export const canShare = () => typeof navigator.share === 'function'

export function useCopy(address: string) {
  return useMutation({
    networkMode: 'always',
    mutationFn: async () => navigator.clipboard.writeText(address),
    onSuccess: () => vibrate('success'),
  })
}

type SharedLink = { readonly title: string; readonly address: string }

export function useShare({ title, address }: SharedLink) {
  return useMutation({
    networkMode: 'always',
    mutationFn: async () => navigator.share({ title, url: address }),
  })
}

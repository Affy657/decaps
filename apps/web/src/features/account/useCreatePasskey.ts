import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPasskey } from './passkeys'

export const PASSKEYS_KEY = ['passkeys']

export function useCreatePasskey() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: createPasskey,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PASSKEYS_KEY }),
  })
}

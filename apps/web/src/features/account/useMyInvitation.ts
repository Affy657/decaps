import { useQuery } from '@tanstack/react-query'
import { readMyInvitation } from './accountApi'

export function useMyInvitation({ enabled }: { readonly enabled: boolean }) {
  return useQuery({ queryKey: ['my-invitation'], queryFn: readMyInvitation, enabled })
}

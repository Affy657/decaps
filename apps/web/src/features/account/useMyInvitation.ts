import { useQuery } from '@tanstack/react-query'
import { readMyInvitation } from './accountApi'

export function useMyInvitation() {
  return useQuery({ queryKey: ['my-invitation'], queryFn: readMyInvitation })
}

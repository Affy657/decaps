import { useQuery } from '@tanstack/react-query'
import { readPublicProfile } from './accountApi'

export const usePublicProfile = (username: string | undefined) =>
  useQuery({
    queryKey: ['public-profile', username],
    queryFn: () => readPublicProfile(username ?? ''),
    enabled: username !== undefined,
  })

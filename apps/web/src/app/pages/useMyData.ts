import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type CollectionAnswer, type Profile } from '@/shared/api/client'

export type MemberData = { readonly profile: Profile; readonly collection: CollectionAnswer }

async function readMyData(): Promise<MemberData> {
  const [profile, collection] = await Promise.all([
    apiClient.GET('/me'),
    apiClient.GET('/me/collection'),
  ])
  return { profile: dataOf(profile), collection: dataOf(collection) }
}

export function useMyData() {
  return useQuery({ queryKey: ['my-data'], queryFn: readMyData, gcTime: 0 })
}

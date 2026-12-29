import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import {
  apiClient,
  type CollectionAnswer,
  type OwnedExtra,
  type Profile,
} from '@/shared/api/client'

export type MemberData = {
  readonly profile: Profile
  readonly collection: CollectionAnswer
  readonly extras: readonly OwnedExtra[]
}

async function readMyData(): Promise<MemberData> {
  const [profile, collection, extras] = await Promise.all([
    apiClient.GET('/me'),
    apiClient.GET('/me/collection'),
    apiClient.GET('/me/extras'),
  ])
  return { profile: dataOf(profile), collection: dataOf(collection), extras: dataOf(extras) }
}

export function useMyData() {
  return useQuery({ queryKey: ['my-data'], queryFn: readMyData, gcTime: 0 })
}

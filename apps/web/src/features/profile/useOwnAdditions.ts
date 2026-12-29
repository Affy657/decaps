import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type OwnAddition } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

async function readOwnAdditions(): Promise<OwnAddition[]> {
  return dataOf(await apiClient.GET('/me/additions'))
}

export function useOwnAdditions() {
  return useQuery({ queryKey: ['own-additions'], queryFn: readOwnAdditions, ...keptOnPhone })
}

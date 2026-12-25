import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type OwnAddition } from '@/shared/api/client'

async function readSentBeers(): Promise<OwnAddition[]> {
  return dataOf(await apiClient.GET('/me/additions'))
}

export function useSentBeers() {
  return useQuery({ queryKey: ['sent-beers'], queryFn: readSentBeers })
}

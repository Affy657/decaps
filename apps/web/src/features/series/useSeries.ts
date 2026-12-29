import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type Series } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

export const SERIES_KEY = ['series']
const FRESH_FOR_MS = 5 * 60_000

async function readSeries(): Promise<readonly Series[]> {
  return dataOf(await apiClient.GET('/series'))
}

export function useSeries() {
  return useQuery({
    queryKey: SERIES_KEY,
    queryFn: readSeries,
    staleTime: FRESH_FOR_MS,
    ...keptOnPhone,
  })
}

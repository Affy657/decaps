import { useQuery } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type MappedBrewery } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

export const MAPPED_BREWERIES_KEY = ['mapped-breweries']

const FRESH_FOR_MS = 5 * 60_000

async function readBreweries(): Promise<readonly MappedBrewery[]> {
  return dataOf(await apiClient.GET('/breweries'))
}

export function useMappedBreweries() {
  return useQuery({
    queryKey: MAPPED_BREWERIES_KEY,
    queryFn: readBreweries,
    staleTime: FRESH_FOR_MS,
    ...keptOnPhone,
  })
}

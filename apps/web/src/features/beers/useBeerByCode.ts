import { skipToken, useQuery } from '@tanstack/react-query'
import { ApiError, apiClient } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'

const NOT_FOUND = 404
const CATALOG_STALE_TIME_MS = 3_600_000

async function fetchBeerByCode(gtin: Gtin) {
  const { data, response } = await apiClient.GET('/codes/{gtin}', {
    params: { path: { gtin } },
  })
  if (response.status === NOT_FOUND) return null
  if (data === undefined) throw new ApiError(response.status)
  return data
}

export function useBeerByCode(gtin: Gtin | null) {
  return useQuery({
    queryKey: ['beer-by-code', gtin],
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: gtin === null ? skipToken : () => fetchBeerByCode(gtin),
  })
}

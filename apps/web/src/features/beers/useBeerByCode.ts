import { skipToken, useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/client'
import { ApiError, errorCodeOf } from '@/shared/api/errors'
import type { Gtin } from '@/shared/domain/gtin'

const CATALOG_STALE_TIME_MS = 3_600_000

async function fetchBeerByCode(gtin: Gtin) {
  const { data, error, response } = await apiClient.GET('/codes/{gtin}', {
    params: { path: { gtin } },
  })
  if (data !== undefined) return data
  const code = errorCodeOf(error)
  if (code === 'unknownGtin') return null
  throw new ApiError(response.status, code)
}

export function useBeerByCode(gtin: Gtin | null) {
  return useQuery({
    queryKey: ['beer-by-code', gtin],
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: gtin === null ? skipToken : () => fetchBeerByCode(gtin),
  })
}

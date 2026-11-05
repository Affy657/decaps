import { useQuery } from '@tanstack/react-query'
import { apiClient } from '@/shared/api/client'
import type { Gtin } from '@/shared/domain/gtin'

const NOT_FOUND = 404

async function fetchBeerByCode(gtin: Gtin) {
  const { data, response } = await apiClient.GET('/codes/{gtin}', {
    params: { path: { gtin } },
  })
  if (response.status === NOT_FOUND) return null
  if (data === undefined) throw new Error(`Unexpected response ${response.status}`)
  return data
}

export function useBeerByCode(gtin: Gtin | null) {
  return useQuery({
    queryKey: ['beer-by-code', gtin],
    enabled: gtin !== null,
    queryFn: () => fetchBeerByCode(gtin as Gtin),
  })
}

import { skipToken, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { apiClient } from '@/shared/api/client'
import { ApiError, errorCodeOf, type ApiErrorCode } from '@/shared/api/errors'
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

export type LookupProblem = 'offline' | 'serverDown' | ApiErrorCode

function problemOf(error: Error | null, isPaused: boolean): LookupProblem | null {
  if (isPaused) return 'offline'
  if (error === null) return null
  return (error instanceof ApiError ? error.code : null) ?? 'serverDown'
}

export function useBeerByCode(gtin: Gtin | null) {
  const [retried, setRetried] = useState<{ readonly problem: LookupProblem | null }>()
  const { data, error, isPaused, isLoading, refetch } = useQuery({
    queryKey: ['beer-by-code', gtin],
    staleTime: CATALOG_STALE_TIME_MS,
    queryFn: gtin === null ? skipToken : () => fetchBeerByCode(gtin),
  })
  if (gtin === null && retried !== undefined) setRetried(undefined)
  const problem = problemOf(error, isPaused)
  const isRetrying = isLoading && retried !== undefined

  const retry = () => {
    setRetried({ problem })
    void refetch()
  }

  return {
    beer: data,
    problem: isRetrying ? retried.problem : problem,
    isLooking: isLoading && !isRetrying,
    isRetrying,
    retry,
  }
}

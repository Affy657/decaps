import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useState } from 'react'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { addToCollection } from '@/features/collection/collectionCache'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type ScanRequest } from '@/shared/api/client'
import { problemOf, type Problem } from '@/shared/api/problem'
import { shouldRetry } from '@/shared/api/queryClient'
import type { BeerFormat } from '@/shared/domain/format'
import type { Gtin } from '@/shared/domain/gtin'

async function recordScan(request: ScanRequest) {
  const answer = dataOf(await apiClient.POST('/me/scans', { body: request }))
  return 'beer' in answer ? { ...answer, beer: toCollectedBeer(answer.beer) } : answer
}

export type ScanAnswer = Awaited<ReturnType<typeof recordScan>>
export type AnswerTo<Outcome extends ScanAnswer['outcome']> = Extract<
  ScanAnswer,
  { outcome: Outcome }
>
type ScanResult =
  | { readonly kind: 'answered'; readonly answer: ScanAnswer }
  | { readonly kind: 'failed'; readonly problem: Problem }

function resultOf(
  answer: ScanAnswer | undefined,
  error: Error | null,
  isPaused: boolean,
): ScanResult | null {
  if (answer !== undefined) return { kind: 'answered', answer }
  const problem = problemOf(error, isPaused)
  return problem === null ? null : { kind: 'failed', problem }
}

export function useScan() {
  const queryClient = useQueryClient()
  const [previous, setPrevious] = useState<ScanResult | null>(null)
  const { mutate, reset, data, error, isPaused, variables } = useMutation<
    ScanAnswer,
    Error,
    ScanRequest
  >({
    mutationFn: recordScan,
    retry: shouldRetry,
    onSuccess: (answer) => {
      if ('progress' in answer) addToCollection(queryClient, answer.beer, answer.progress)
    },
  })
  const latest = resultOf(data, error, isPaused)

  const record = useCallback(
    (gtin: Gtin) => {
      setPrevious(null)
      mutate({ scanId: crypto.randomUUID(), gtin, format: null })
    },
    [mutate],
  )
  const forget = () => {
    setPrevious(null)
    reset()
  }
  const sendAgain = (change: Partial<ScanRequest>) => {
    if (variables === undefined) return
    setPrevious(latest)
    mutate({ ...variables, ...change })
  }

  return {
    result: latest ?? previous,
    isSendingAgain: latest === null && previous !== null,
    record,
    forget,
    retry: () => sendAgain({}),
    chooseFormat: (format: BeerFormat) => sendAgain({ format }),
  }
}

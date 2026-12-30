import { useMutation, useQueryClient, type Mutation, type QueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { toCollectedBeer } from '@/features/collection/collectedBeer'
import { addToCollection } from '@/features/collection/collectionCache'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type AdditionAnswer, type ScanRequest } from '@/shared/api/client'
import { problemOf, type Problem } from '@/shared/api/problem'
import { shouldRetry } from '@/shared/api/queryClient'
import { findNetwork } from '@/shared/api/findNetwork'
import type { Gtin } from '@/shared/domain/gtin'

const SCAN_KEY = ['scan']

type CodeScan = ScanRequest & { readonly gtin: Gtin; readonly isAddition: boolean }
export type Addition = Pick<ScanRequest, 'format' | 'opinion'>

const SECOND_MS = 1000

function toScanAnswer(answer: AdditionAnswer) {
  if (answer.outcome === 'limitReached') {
    const { waitSeconds, ...refusal } = answer
    return { ...refusal, nextAdditionAt: Date.now() + waitSeconds * SECOND_MS }
  }
  return 'beer' in answer ? { ...answer, beer: toCollectedBeer(answer.beer) } : answer
}

export type ScanAnswer = ReturnType<typeof toScanAnswer>
export type AnswerTo<Outcome extends ScanAnswer['outcome']> = Extract<
  ScanAnswer,
  { outcome: Outcome }
>
export type BeerToAdd = AnswerTo<'notOwned' | 'otherFormatOwned'>
export type ScanResult =
  | {
      readonly kind: 'answered'
      readonly answer: ScanAnswer
      readonly isNeverSeen?: boolean
    }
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

const isOffline = (result: ScanResult | null) =>
  result?.kind === 'failed' && result.problem === 'offline'

const hasAdded = (scan: CodeScan | undefined, answer: ScanAnswer | undefined) =>
  scan?.isAddition === true && answer !== undefined && 'beer' in answer

export const isToAdd = (answer: ScanAnswer): answer is BeerToAdd =>
  answer.outcome === 'notOwned' || answer.outcome === 'otherFormatOwned'

const isWaitingForNetwork = ({ state }: Mutation) => state.isPaused

function dropWaitingScans(queryClient: QueryClient): void {
  const mutations = queryClient.getMutationCache()
  mutations
    .findAll({ mutationKey: SCAN_KEY, predicate: isWaitingForNetwork })
    .forEach((waiting) => mutations.remove(waiting))
}

const lookUp = (gtin: Gtin) => apiClient.GET('/codes/{gtin}', { params: { path: { gtin } } })

const recordScan = (body: ScanRequest) => apiClient.POST('/me/scans', { body })

async function answerTo({ isAddition, ...request }: CodeScan): Promise<ScanAnswer> {
  return toScanAnswer(dataOf(await (isAddition ? recordScan(request) : lookUp(request.gtin))))
}

export function useScan(onAdded: (beerId: string) => void) {
  const queryClient = useQueryClient()
  const [added, setAdded] = useState<ScanResult | null>(null)
  const [previous, setPrevious] = useState<ScanResult | null>(null)
  const [lookedUp, setLookedUp] = useState<BeerToAdd | null>(null)
  const collect = (answer: ScanAnswer) => {
    if (!('beer' in answer)) return
    const progress = 'progress' in answer ? answer.progress : null
    void addToCollection(queryClient, answer.beer, progress)
  }
  const { mutate, reset, data, error, isPaused, variables } = useMutation<
    ScanAnswer,
    Error,
    CodeScan
  >({
    mutationKey: SCAN_KEY,
    mutationFn: answerTo,
    retry: shouldRetry,
    onSuccess: collect,
  })
  const latest = resultOf(data, error, isPaused)
  const news = hasAdded(variables, data) ? null : latest
  if (isPaused && !isOffline(previous)) setPrevious(latest)

  useEffect(() => () => dropWaitingScans(queryClient), [queryClient])

  const send = useCallback(
    (request: CodeScan) =>
      mutate(request, {
        onSuccess: (answer) => {
          if (isToAdd(answer)) setLookedUp(answer)
          else if (request.isAddition && 'beer' in answer) onAdded(answer.beer.id)
        },
      }),
    [mutate, onAdded],
  )
  const record = useCallback(
    (gtin: Gtin) => {
      setPrevious(null)
      send({ scanId: crypto.randomUUID(), gtin, format: null, isAddition: false })
    },
    [send],
  )
  const forget = () => {
    dropWaitingScans(queryClient)
    setPrevious(null)
    setAdded(null)
    reset()
  }
  const settle = (addition: AdditionAnswer, isNeverSeen: boolean) =>
    setAdded({ kind: 'answered', answer: toScanAnswer(addition), isNeverSeen })
  const sendAgain = (change: Partial<CodeScan>) => {
    if (variables === undefined) return
    setPrevious(added ?? latest)
    setAdded(null)
    send({ ...variables, ...change })
  }

  const sendOrFindNetwork = (change: Partial<CodeScan>) =>
    isPaused ? void findNetwork() : sendAgain(change)

  return {
    request: variables ?? null,
    result: added ?? news ?? previous,
    beerToAdd: variables?.isAddition === true ? lookedUp : null,
    isSendingAgain: news === null && previous !== null,
    record,
    forget,
    keep: (addition: AdditionAnswer) => collect(toScanAnswer(addition)),
    settle,
    retry: () => sendOrFindNetwork({}),
    add: (addition: Addition) => sendOrFindNetwork({ ...addition, isAddition: true }),
  }
}

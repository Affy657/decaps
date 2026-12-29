import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { changeShown } from '@/shared/api/changeShown'
import { keptOnPhone } from '@/shared/api/keptAnswers'
import { toCollectedExtra, type CollectedExtra, type ExtraOpinion } from './collectedExtra'

export const EXTRAS_KEY = ['extras']
const ONE_CHANGE_AT_A_TIME = {
  mutationKey: ['extrasChange'],
  networkMode: 'always',
  scope: { id: 'extras' },
} as const

type KeptExtra = ExtraOpinion & { readonly id: string }

async function readExtras(): Promise<readonly CollectedExtra[]> {
  return dataOf(await apiClient.GET('/me/extras')).map(toCollectedExtra)
}

async function keepExtra({ id, ...body }: KeptExtra): Promise<readonly CollectedExtra[]> {
  const params = { path: { extra: id } }
  return dataOf(await apiClient.PUT('/me/extras/{extra}', { params, body })).map(toCollectedExtra)
}

async function removeExtra(id: string): Promise<void> {
  checkAnswer(await apiClient.DELETE('/me/extras/{extra}', { params: { path: { extra: id } } }))
}

type Extras = readonly CollectedExtra[]

const isLastChange = (queryClient: QueryClient) =>
  queryClient.isMutating({ mutationKey: ONE_CHANGE_AT_A_TIME.mutationKey }) === 1

const readAgain = (queryClient: QueryClient) =>
  void queryClient.invalidateQueries({ queryKey: EXTRAS_KEY })

function isReadingUnfinished(queryClient: QueryClient): boolean {
  const reading = queryClient.getQueryState(EXTRAS_KEY)
  if (reading === undefined) return false
  return reading.fetchStatus !== 'idle' || reading.status === 'error' || reading.isInvalidated
}

const stopReading = (queryClient: QueryClient) =>
  queryClient.cancelQueries({ queryKey: EXTRAS_KEY })

export function useExtras() {
  return useQuery({ queryKey: EXTRAS_KEY, queryFn: readExtras, ...keptOnPhone })
}

export function useKeepExtra() {
  const queryClient = useQueryClient()
  return useMutation({
    ...ONE_CHANGE_AT_A_TIME,
    mutationFn: keepExtra,
    onMutate: async ({ id, ...opinion }) => {
      await stopReading(queryClient)
      changeShown<Extras>(queryClient, EXTRAS_KEY, (extras) =>
        extras.map((owned) => (owned.extra.id === id ? { ...owned, ...opinion } : owned)),
      )
    },
    onSuccess: async (extras) => {
      if (!isLastChange(queryClient)) {
        await queryClient.invalidateQueries({ queryKey: EXTRAS_KEY, refetchType: 'none' })
        return
      }
      await stopReading(queryClient)
      queryClient.setQueryData<Extras>(EXTRAS_KEY, extras)
    },
    onError: () => readAgain(queryClient),
  })
}

export function useRemoveExtra() {
  const queryClient = useQueryClient()
  return useMutation({
    ...ONE_CHANGE_AT_A_TIME,
    mutationFn: removeExtra,
    onSuccess: async (_, id) => {
      const isUnfinished = isReadingUnfinished(queryClient)
      await stopReading(queryClient)
      changeShown<Extras>(queryClient, EXTRAS_KEY, (extras) =>
        extras.filter(({ extra }) => extra.id !== id),
      )
      if (isUnfinished) readAgain(queryClient)
    },
  })
}

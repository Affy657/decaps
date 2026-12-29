import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { problemOf } from '@/shared/api/problem'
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

async function show(
  queryClient: QueryClient,
  update: (extras: Extras | undefined) => Extras | undefined,
): Promise<{ readonly hasStoppedReading: boolean }> {
  const isReading = queryClient.isFetching({ queryKey: EXTRAS_KEY }) > 0
  await queryClient.cancelQueries({ queryKey: EXTRAS_KEY })
  queryClient.setQueryData<Extras>(EXTRAS_KEY, update)
  return { hasStoppedReading: isReading }
}

export function useExtras() {
  const { data, error, isPaused, refetch } = useQuery({ queryKey: EXTRAS_KEY, queryFn: readExtras })
  return {
    extras: data,
    problem: problemOf(error, isPaused),
    retry: () => void refetch(),
  }
}

export function useKeepExtra() {
  const queryClient = useQueryClient()
  return useMutation({
    ...ONE_CHANGE_AT_A_TIME,
    mutationFn: keepExtra,
    onMutate: async ({ id, ...opinion }) => {
      await show(queryClient, (extras) =>
        extras?.map((owned) => (owned.extra.id === id ? { ...owned, ...opinion } : owned)),
      )
    },
    onSuccess: async (extras) => {
      if (isLastChange(queryClient)) await show(queryClient, () => extras)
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
      const { hasStoppedReading } = await show(queryClient, (extras) =>
        extras?.filter(({ extra }) => extra.id !== id),
      )
      if (hasStoppedReading) readAgain(queryClient)
    },
  })
}

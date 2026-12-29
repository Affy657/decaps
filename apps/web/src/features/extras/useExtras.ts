import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient } from '@/shared/api/client'
import { problemOf } from '@/shared/api/problem'
import { toCollectedExtra, type CollectedExtra, type ExtraOpinion } from './collectedExtra'

const EXTRAS_KEY = ['extras']
const ONE_CHANGE_AT_A_TIME = { networkMode: 'always', scope: { id: 'extras' } } as const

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
    onSuccess: (extras) => queryClient.setQueryData(EXTRAS_KEY, extras),
  })
}

export function useRemoveExtra() {
  const queryClient = useQueryClient()
  return useMutation({
    ...ONE_CHANGE_AT_A_TIME,
    mutationFn: removeExtra,
    onSuccess: (_, id) => {
      queryClient.setQueryData<readonly CollectedExtra[]>(EXTRAS_KEY, (extras) =>
        extras?.filter(({ extra }) => extra.id !== id),
      )
    },
  })
}

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type OwnStrike } from '@/shared/api/client'
import { isMissing } from '@/shared/api/errors'
import { PROFILE_KEY } from '@/shared/api/queryClient'

const STRIKES_KEY = ['strikes']
const FRESH_FOR_MS = 5 * 60_000

async function readStrikes(): Promise<readonly OwnStrike[]> {
  return dataOf(await apiClient.GET('/me/strikes'))
}

async function acknowledgeStrike(strike: string): Promise<void> {
  checkAnswer(
    await apiClient.PUT('/me/strikes/{strike}/acknowledgement', { params: { path: { strike } } }),
  )
}

const useStrikes = () =>
  useQuery({
    queryKey: STRIKES_KEY,
    queryFn: readStrikes,
    staleTime: FRESH_FOR_MS,
    refetchOnWindowFocus: true,
  })

export const useUnreadStrike = (): OwnStrike | undefined =>
  useStrikes().data?.find(({ isAcknowledged }) => !isAcknowledged)

export const useHasReadEveryStrike = (): boolean =>
  useStrikes().data?.every(({ isAcknowledged }) => isAcknowledged) === true

export const useSuspendingStrike = (): OwnStrike | undefined =>
  useStrikes().data?.find(({ suspends }) => suspends)

export function useAcknowledge() {
  const queryClient = useQueryClient()
  return useMutation({
    networkMode: 'always',
    mutationFn: acknowledgeStrike,
    onSuccess: (_, read) => {
      queryClient.setQueryData<readonly OwnStrike[]>(STRIKES_KEY, (strikes) =>
        strikes?.map((strike) =>
          strike.id === read ? { ...strike, isAcknowledged: true } : strike,
        ),
      )
      void queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
    },
    onError: (error) => {
      if (!isMissing(error)) return
      void queryClient.invalidateQueries({ queryKey: STRIKES_KEY })
      void queryClient.invalidateQueries({ queryKey: PROFILE_KEY })
    },
  })
}

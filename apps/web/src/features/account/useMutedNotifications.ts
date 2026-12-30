import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type NotificationKind } from '@/shared/api/client'

const MUTED_KEY = ['muted-notifications']

type Muted = readonly NotificationKind[]

async function readMuted(): Promise<Muted> {
  return dataOf(await apiClient.GET('/me/notifications/muted')).kinds
}

async function mute(kinds: Muted): Promise<void> {
  checkAnswer(await apiClient.PUT('/me/notifications/muted', { body: { kinds: [...kinds] } }))
}

export function useMutedNotifications() {
  return useQuery({ queryKey: MUTED_KEY, queryFn: readMuted })
}

export function useMuteNotifications() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: MUTED_KEY,
    networkMode: 'always',
    scope: { id: 'muted-notifications' },
    mutationFn: mute,
    onMutate: async (kinds) => {
      queryClient.setQueryData<Muted>(MUTED_KEY, kinds)
      await queryClient.cancelQueries({ queryKey: MUTED_KEY })
    },
    onSettled: () => {
      const isLast = queryClient.isMutating({ mutationKey: MUTED_KEY }) === 1
      return isLast ? queryClient.invalidateQueries({ queryKey: MUTED_KEY }) : undefined
    },
  })
}

import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { checkAnswer, dataOf } from '@/shared/api/answers'
import { apiClient, type ReceivedNotification } from '@/shared/api/client'
import { keptOnPhone } from '@/shared/api/keptAnswers'

const NOTIFICATIONS_KEY = ['notifications']
export const NEW_NOTIFICATIONS_KEY = [...NOTIFICATIONS_KEY, 'new']
export const RECEIVED_NOTIFICATIONS_KEY = [...NOTIFICATIONS_KEY, 'received']
export const RECAP_KEY = [...NOTIFICATIONS_KEY, 'recap']

async function countNewNotifications(): Promise<number> {
  return dataOf(await apiClient.GET('/me/notifications/new')).count
}

async function readNotifications(): Promise<readonly ReceivedNotification[]> {
  return dataOf(await apiClient.GET('/me/notifications'))
}

async function seeNotifications(until: string): Promise<void> {
  checkAnswer(await apiClient.PUT('/me/notifications/seen', { body: { until } }))
}

const useCount = () =>
  useQuery({
    queryKey: NEW_NOTIFICATIONS_KEY,
    queryFn: countNewNotifications,
    refetchOnWindowFocus: 'always',
  })

export const useNewNotifications = (): number => useCount().data ?? 0

export const useIsNewCounted = (): boolean => useCount().isFetched

export function useReceivedNotifications() {
  return useQuery({
    queryKey: RECEIVED_NOTIFICATIONS_KEY,
    queryFn: readNotifications,
    ...keptOnPhone,
    refetchOnMount: 'always',
    refetchOnWindowFocus: 'always',
  })
}

export function forgetNotifications(queryClient: QueryClient): void {
  queryClient.removeQueries({ queryKey: RECEIVED_NOTIFICATIONS_KEY })
  void queryClient.invalidateQueries({ queryKey: NEW_NOTIFICATIONS_KEY })
}

const asNew = (notification: ReceivedNotification) => ({ ...notification, isNew: true })

export function useNewSinceOpened(
  notifications: readonly ReceivedNotification[],
): readonly ReceivedNotification[] {
  const [marked, setMarked] = useState<ReadonlySet<string>>(new Set())
  const arrived = notifications.filter(({ id, isNew }) => isNew && !marked.has(id))
  if (arrived.length > 0) setMarked(new Set([...marked, ...arrived.map(({ id }) => id)]))
  return notifications.map((notification) =>
    marked.has(notification.id) ? asNew(notification) : notification,
  )
}

export function useSeeUntil(): (until: string) => void {
  const queryClient = useQueryClient()
  const { mutate } = useMutation({
    mutationFn: seeNotifications,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: NEW_NOTIFICATIONS_KEY })
      queryClient.setQueryData(NEW_NOTIFICATIONS_KEY, 0)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: RECEIVED_NOTIFICATIONS_KEY,
        refetchType: 'all',
      })
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: NEW_NOTIFICATIONS_KEY })
    },
  })
  return mutate
}

export function useSeeing(notifications: readonly ReceivedNotification[]): void {
  const see = useSeeUntil()
  const latest = notifications.find(({ isNew }) => isNew)?.receivedAt
  useEffect(() => {
    if (latest !== undefined) see(latest)
  }, [latest, see])
}

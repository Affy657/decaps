import { useMutation } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type NotificationKind, type NotificationTrial } from '@/shared/api/client'

async function tryNotification(kind: NotificationKind): Promise<NotificationTrial> {
  return dataOf(await apiClient.POST('/admin/notifications/trial', { body: { kind } }))
}

export const useNotificationTrial = () =>
  useMutation({ networkMode: 'always', mutationFn: tryNotification })

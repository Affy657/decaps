import { useMutation } from '@tanstack/react-query'
import { dataOf } from '@/shared/api/answers'
import { apiClient, type NotificationTrial, type NotificationTrialBody } from '@/shared/api/client'

async function tryNotification(body: NotificationTrialBody): Promise<NotificationTrial> {
  return dataOf(await apiClient.POST('/admin/notifications/trial', { body }))
}

export const useNotificationTrial = () =>
  useMutation({ networkMode: 'always', mutationFn: tryNotification })

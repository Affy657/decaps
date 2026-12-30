import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { NEW_NOTIFICATIONS_KEY } from '@/features/notifications/useReceivedNotifications'
import { PROFILE_KEY } from '@/shared/api/queryClient'
import { keepCountOnIcon } from './appIcon'

function openApp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const setAppBadge = vi.fn(() => Promise.resolve())
  const notification = { close: vi.fn() }
  const getNotifications = vi.fn(() => Promise.resolve([notification, notification]))
  const versions = {
    getRegistration: () =>
      Promise.resolve({ getNotifications } as unknown as ServiceWorkerRegistration),
  }
  keepCountOnIcon(queryClient.getQueryCache(), { setAppBadge }, versions)
  return { queryClient, setAppBadge, notification, getNotifications }
}

describe('keepCountOnIcon', () => {
  it('follows the new notifications that the server counts', async () => {
    const { queryClient, setAppBadge, getNotifications } = openApp()
    await queryClient.query({
      queryKey: NEW_NOTIFICATIONS_KEY,
      queryFn: () => Promise.resolve(2),
    })
    expect(setAppBadge.mock.calls).toEqual([[2]])
    expect(getNotifications).not.toHaveBeenCalled()
  })

  it('writes a number again after a notification changed it while the app was away', async () => {
    const { queryClient, setAppBadge } = openApp()
    queryClient.setQueryData(NEW_NOTIFICATIONS_KEY, 0)
    queryClient.setQueryData(NEW_NOTIFICATIONS_KEY, 0)
    expect(setAppBadge.mock.calls).toEqual([[0], [0]])
  })

  it('clears the icon and the notifications of the phone once all are seen', async () => {
    const { queryClient, setAppBadge, notification } = openApp()
    queryClient.setQueryData(NEW_NOTIFICATIONS_KEY, 0)
    expect(setAppBadge.mock.calls).toEqual([[0]])
    await vi.waitFor(() => expect(notification.close).toHaveBeenCalledTimes(2))
  })

  it('clears them when nobody is signed in', async () => {
    const { queryClient, setAppBadge, notification } = openApp()
    queryClient.setQueryData(PROFILE_KEY, null)
    expect(setAppBadge.mock.calls).toEqual([[0]])
    await vi.waitFor(() => expect(notification.close).toHaveBeenCalledTimes(2))
  })

  it('leaves the icon alone for any other answer, or without one', async () => {
    const { queryClient, setAppBadge } = openApp()
    queryClient.setQueryData(PROFILE_KEY, { username: 'Zoé' })
    queryClient.setQueryData(['collection'], 0)
    await queryClient
      .query({
        queryKey: NEW_NOTIFICATIONS_KEY,
        queryFn: () => Promise.reject(new Error('no network')),
      })
      .catch(() => undefined)
    expect(setAppBadge).not.toHaveBeenCalled()
  })

  it('does without a browser that keeps no app', () => {
    const queryClient = new QueryClient()
    keepCountOnIcon(queryClient.getQueryCache(), {}, undefined)
    expect(() => queryClient.setQueryData(NEW_NOTIFICATIONS_KEY, 0)).not.toThrow()
  })
})

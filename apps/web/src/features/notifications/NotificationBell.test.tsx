import { QueryClient } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { Language } from '@/shared/i18n/languages'
import { PATHS } from '@/shared/paths'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp, withClient } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import { NotificationBell } from './NotificationBell'
import { NEW_NOTIFICATIONS_KEY } from './useReceivedNotifications'

function open(answer: () => Response, language?: Language) {
  stubApi({ 'GET /me/notifications/new': answer })
  const page = withRouter(<NotificationBell />)
  return { ...render(withApp(page.screen, language)), router: page.router }
}

const counting = (count: number) => () => Response.json({ count })

describe('NotificationBell', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows how many notifications are new, and opens them', async () => {
    const { container, router } = open(counting(3))
    const bell = await screen.findByRole('button', { name: 'Notifications, 3 nouvelles' })
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    fireEvent.click(bell)
    expect(router.state.location.pathname).toBe(PATHS.notifications)
  })

  it.each([
    [1, 'Notifications, 1 nouvelle', '1'],
    [9, 'Notifications, 9 nouvelles', '9'],
    [10, 'Notifications, 10 nouvelles', '9+'],
  ])('keeps %i in its cap', async (count, name, shown) => {
    open(counting(count))
    expect(await screen.findByRole('button', { name })).toBeInTheDocument()
    expect(screen.getByText(shown)).toBeInTheDocument()
  })

  it('counts in English too', async () => {
    open(counting(2), 'en')
    expect(await screen.findByRole('button', { name: 'Notifications, 2 new' })).toBeInTheDocument()
  })

  it.each([
    ['nothing is new', counting(0), 'success'],
    ['the count is not known', refusal(500, 'unexpected'), 'error'],
  ])('shows no number when %s', async (_, answer, status) => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    stubApi({ 'GET /me/notifications/new': answer })
    render(withRouter(<NotificationBell />).screen, { wrapper: withClient(client) })
    await waitFor(() => expect(client.getQueryState(NEW_NOTIFICATIONS_KEY)?.status).toBe(status))
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })
})

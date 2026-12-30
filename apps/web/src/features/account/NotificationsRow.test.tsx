import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { stubApi } from '@/shared/test/answers'
import { forgetNotifyingPhone, stubNotifyingPhone } from '@/shared/test/notifyingPhone'
import { withApp } from '@/shared/test/withApp'
import { withRouter } from '@/shared/test/withRouter'
import { NotificationsRow } from './NotificationsRow'

const row = () => screen.getByRole('link', { name: /^Notifications/ })

function open() {
  const requests = stubApi({
    'GET /me/notifications/muted': () => Response.json({ kinds: ['cheerReceived'] }),
  })
  render(withApp(withRouter(<NotificationsRow />, '/app/settings').screen))
  return requests
}

describe('NotificationsRow', () => {
  beforeEach(() => stubNotifyingPhone({ permission: 'granted', subscribed: true }))

  afterEach(() => {
    forgetNotifyingPhone()
    vi.unstubAllGlobals()
  })

  it('counts what rings, and leads to the choice', async () => {
    open()
    expect(await screen.findByText('6 sur 7')).toBeInTheDocument()
    expect(row()).toHaveAttribute('href', '/app/settings/notifications')
  })

  it('counts nothing on a phone that stays silent', async () => {
    stubNotifyingPhone()
    const requests = open()
    await waitFor(() => expect(requests).toHaveLength(1))
    expect(row()).toHaveTextContent(/^Notifications$/)
  })
})

import { act, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectInstallationOffer } from '@/features/account/installationOffer'
import { expectPasskeyOffer } from '@/features/account/passkeyOffer'
import { recapWith } from '@/features/recap/testRecap'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { forgetPasskeyPhone, stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { withApp } from '@/shared/test/withApp'
import { MemberRoute } from './MemberRoute'

const { recap } = await loadPageTexts()

const RECAP = 'GET /me/recap'
const UNREAD_STRIKE = {
  id: 'strike-1',
  reason: 'fakeBeer',
  beerName: 'Pipeau',
  expiresAt: '2027-06-28T12:00:00Z',
  additionsBlockedUntil: null,
  suspends: false,
  rank: 1,
  isAcknowledged: false,
}

const onAndroid = () =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Linux; Android 16)')

function open({ path = '/app/collection', count = 1, strikes = [] as unknown[] } = {}) {
  const requests = stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/strikes': () => Response.json(strikes),
    'GET /me/notifications/new': () => Response.json({ count }),
    [RECAP]: () => Response.json(recapWith()),
  })
  const router = createMemoryRouter(
    [{ Component: MemberRoute, children: [{ path: '*', element: <h1>Page</h1> }] }],
    { initialEntries: [path] },
  )
  render(withApp(<RouterProvider router={router} />))
  const asked = () => requests.map(({ route }) => route)
  return { router, asked }
}

const longEnough = () => act(() => new Promise((resolve) => setTimeout(resolve, 300)))

const settled = async (asked: () => readonly string[]) => {
  await screen.findByRole('heading', { name: 'Page' })
  await waitFor(() => expect(asked()).toContain('GET /me/notifications/new'))
  await waitFor(() => expect(asked()).toContain('GET /me/strikes'))
  await longEnough()
}

describe('the recap of what is new', () => {
  afterEach(() => {
    forgetPasskeyPhone()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('opens with the app', async () => {
    open()
    expect(await screen.findByRole('dialog', { name: recap.title })).toBeInTheDocument()
  })

  it('asks for nothing when nothing is new', async () => {
    const { asked } = open({ count: 0 })
    await settled(asked)
    expect(asked()).not.toContain(RECAP)
  })

  it('never interrupts a scan, and waits for a page of the bar', async () => {
    const { router, asked } = open({ path: '/app/scan' })
    await settled(asked)
    expect(asked()).not.toContain(RECAP)
    await router.navigate('/app/profile')
    expect(await screen.findByRole('dialog', { name: recap.title })).toBeInTheDocument()
  })

  it('lets a strike be read first', async () => {
    const { asked } = open({ strikes: [UNREAD_STRIKE] })
    expect(await screen.findByRole('dialog', { name: 'Tu as reçu un blâme' })).toBeInTheDocument()
    expect(asked()).not.toContain(RECAP)
  })

  it.each([
    ['of a passkey', expectPasskeyOffer],
    ['of the installation', expectInstallationOffer],
  ])('comes before the offer %s, which waits for another opening', async (_, expectOffer) => {
    stubPasskeyPhone()
    onAndroid()
    expectOffer()
    open()
    const dialog = await screen.findByRole('dialog', { name: recap.title })
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await longEnough()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('leaves its turn to an offer when nothing is new', async () => {
    onAndroid()
    expectInstallationOffer()
    open({ count: 0 })
    expect(await screen.findByRole('dialog', { name: /sous la main|at hand/ })).toBeInTheDocument()
  })
})

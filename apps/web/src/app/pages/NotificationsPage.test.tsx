import { QueryClient } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import {
  NEW_NOTIFICATIONS_KEY,
  RECEIVED_NOTIFICATIONS_KEY,
} from '@/features/notifications/useReceivedNotifications'
import { received } from '@/features/notifications/testNotifications'
import type { ReceivedNotification } from '@/shared/api/client'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { PATHS } from '@/shared/paths'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { NotificationsPage } from './NotificationsPage'

const NOW = new Date('2026-12-24T15:00:00')
const MINUTE = 60_000
const minutesAgo = (minutes: number) => new Date(NOW.getTime() - minutes * MINUTE).toISOString()

const newClient = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })

function open(answer: () => Response, client = newClient()) {
  const requests = stubApi({
    'GET /me/notifications': answer,
    'PUT /me/notifications/seen': () => new Response(null, { status: 204 }),
  })
  client.setQueryData(NEW_NOTIFICATIONS_KEY, 3)
  const router = createMemoryRouter(
    [
      { path: PATHS.notifications, element: <NotificationsPage />, loader: loadPageTexts },
      { path: '*', element: 'Elsewhere' },
    ],
    { initialEntries: [PATHS.notifications] },
  )
  const Client = withClient(client)
  const path = () => router.state.location.pathname
  const { container } = render(<RouterProvider router={router} />, { wrapper: Client })
  const seen = () => requests.filter(({ route }) => route === 'PUT /me/notifications/seen')
  return { container, client, path, seen }
}

const listing =
  (...notifications: ReceivedNotification[]) =>
  () =>
    Response.json(notifications)

describe('NotificationsPage', () => {
  beforeEach(() => {
    keepLanguageChoice('fr')
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
  })
  afterEach(() => {
    localStorage.clear()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it.each([
    ['newFollower', 'Lucas te suit', '/app/members/Lucas'],
    ['cheerReceived', 'Lucas a trinqué à ta découverte : Pipeau', '/app/collection/pipeau'],
    ['beerReceived', 'Lucas t’envoie une bière : Pipeau', '/app/collection/pipeau'],
    ['beerTasted', 'Lucas a goûté ta bière : Pipeau', '/app/collection/pipeau'],
    ['additionApproved', 'Ton ajout est validé, merci : Pipeau', '/app/collection/pipeau'],
    ['photoApproved', 'Ta photo est validée, merci : Pipeau', '/app/collection/pipeau'],
    ['changeApproved', 'Ton info est sur la fiche, merci : Pipeau', '/app/collection/pipeau'],
  ] as const)('leads %s to what it tells', async (kind, words, address) => {
    open(listing(received(kind)))
    const row = await screen.findByRole('link')
    expect(row).toHaveTextContent(words)
    expect(row).toHaveAttribute('href', address)
  })

  it('shows with a question mark a beer that is to find again', async () => {
    const { beer } = received('beerReceived')
    open(
      listing(received('beerReceived', { beer: beer && { ...beer, color: null, isToFind: true } })),
    )
    expect(await screen.findByRole('link')).toHaveTextContent('?')
  })

  it('gathers them by moment and tells which ones are new', async () => {
    const { container } = open(
      listing(
        received('beerTasted', { id: 'a', receivedAt: minutesAgo(5), isNew: true }),
        received('beerReceived', { id: 'b', receivedAt: minutesAgo(26 * 60) }),
        received('newFollower', { id: 'c', receivedAt: minutesAgo(3 * 24 * 60) }),
        received('newFollower', { id: 'd', receivedAt: minutesAgo(12 * 24 * 60) }),
      ),
    )
    const today = await screen.findByRole('region', { name: 'Aujourd’hui' })
    expect(today).toHaveTextContent('il y a 5 min')
    expect(within(today).getByRole('img', { name: 'Nouvelle' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Hier' })).toHaveTextContent('13:00')
    expect(screen.getByRole('region', { name: 'Cette semaine' })).toHaveTextContent('lundi')
    expect(screen.getByRole('region', { name: 'Avant' })).toHaveTextContent('12 décembre')
    expect(screen.getAllByRole('img', { name: 'Nouvelle' })).toHaveLength(1)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('marks them as seen up to the latest, and keeps their mark while the page is open', async () => {
    const latest = minutesAgo(5)
    const { client, seen } = open(
      listing(
        received('beerTasted', { id: 'a', receivedAt: latest, isNew: true }),
        received('newFollower', { id: 'b', receivedAt: minutesAgo(9), isNew: true }),
      ),
    )
    await waitFor(() =>
      expect(seen()).toEqual([expect.objectContaining({ body: { until: latest } })]),
    )
    await waitFor(() => expect(client.getQueryData(NEW_NOTIFICATIONS_KEY)).toBe(0))
    expect(screen.getAllByRole('img', { name: 'Nouvelle' })).toHaveLength(2)
  })

  it('keeps their mark when the list comes again, and forgets it for the next visit', async () => {
    const tasted = received('beerTasted', { receivedAt: minutesAgo(5), isNew: true })
    const answer = vi
      .fn(listing({ ...tasted, isNew: false }))
      .mockImplementationOnce(listing(tasted))
    const { client } = open(answer)
    await waitFor(() =>
      expect(client.getQueryData(RECEIVED_NOTIFICATIONS_KEY)).toEqual([
        expect.objectContaining({ isNew: false }),
      ]),
    )
    expect(screen.getByRole('img', { name: 'Nouvelle' })).toBeInTheDocument()
  })

  it('asks for the list again, however recent the one it has', async () => {
    const client = newClient()
    client.setDefaultOptions({ queries: { retry: false, staleTime: 60 * MINUTE } })
    client.setQueryData(RECEIVED_NOTIFICATIONS_KEY, [])
    open(listing(received('newFollower')), client)
    expect(await screen.findByRole('region', { name: 'Aujourd’hui' })).toBeInTheDocument()
  })

  it('lets no late count come back once all is seen', async () => {
    const client = newClient()
    const held = heldAnswer()
    const asked = client.query({
      queryKey: NEW_NOTIFICATIONS_KEY,
      queryFn: () => held.promise.then(() => 3),
    })
    const answered = asked.catch(() => null)
    const { seen } = open(listing(received('newFollower', { isNew: true })), client)
    await waitFor(() => expect(seen()).toHaveLength(1))
    held.release(new Response())
    await answered
    expect(client.getQueryData(NEW_NOTIFICATIONS_KEY)).toBe(0)
  })

  it('marks nothing when nothing is new', async () => {
    const { seen } = open(listing(received('newFollower')))
    await screen.findByRole('link')
    expect(seen()).toEqual([])
  })

  it('hides the name of a beer that nobody checked', async () => {
    const { beer } = received('beerReceived')
    open(listing(received('beerReceived', { beer: beer && { ...beer, name: null } })))
    expect(await screen.findByRole('link')).toHaveTextContent('Bière en vérification')
  })

  it('leads to the choice of what rings', async () => {
    const { path } = open(listing())
    await userEvent.click(await screen.findByRole('button', { name: 'Choisir mes notifications' }))
    expect(path()).toBe('/app/settings/notifications')
  })

  it('invites to find a friend while nothing came', async () => {
    open(listing())
    expect(await screen.findByRole('heading', { name: 'Rien à signaler' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Trouver un ami' })).toHaveAttribute(
      'href',
      PATHS.findFriend,
    )
  })

  it('offers to try again when the list does not come', async () => {
    open(refusal(500, 'unexpected'))
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })
})

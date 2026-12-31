import { QueryClient } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { received } from '@/features/notifications/testNotifications'
import { RECAP_KEY } from '@/features/notifications/useReceivedNotifications'
import type { Recap } from '@/shared/api/client'
import { vibrate } from '@/shared/feedback/vibrations'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { endAnimation } from '@/shared/test/animation'
import { stubApi } from '@/shared/test/answers'
import { withApp, withClient } from '@/shared/test/withApp'
import { RecapOnce } from './RecapOnce'
import { approval, progressAt, recapWith } from './testRecap'

vi.mock('@/shared/feedback/vibrations')

const SEEN = 'PUT /me/notifications/seen'

function open(facts: Partial<Recap> = {}, answers = {}) {
  const requests = stubApi({
    'GET /me/recap': () => Response.json(recapWith(facts)),
    [SEEN]: () => new Response(null, { status: 204 }),
    ...answers,
  })
  const page = render(withApp(<RecapOnce isDue />))
  const seen = () => requests.filter(({ route }) => route === SEEN).map(({ body }) => body)
  return { ...page, seen }
}

const longEnough = () => act(() => new Promise((resolve) => setTimeout(resolve, 300)))

const theCap = () => screen.findByRole('button', { name: /Touche pour décapsuler/ })

async function uncap() {
  const cap = await theCap()
  await userEvent.click(cap)
  const [squeezed] = cap.children
  if (squeezed === undefined) throw new Error('No cap to squeeze.')
  endAnimation(squeezed)
  return screen.getByRole('dialog')
}

const fillLevel = () => {
  const { parentElement } = screen.getByRole('progressbar')
  const filled = parentElement?.lastElementChild
  if (!filled) throw new Error('No level to fill.')
  endAnimation(filled)
}

describe('RecapOnce', () => {
  beforeEach(() => {
    keepLanguageChoice('fr')
    vi.mocked(vibrate).mockClear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('counts what is new on a cap, and marks nothing as seen yet', async () => {
    const { container, seen } = open({ notifications: [approval('a'), approval('b')] })
    expect(await theCap()).toHaveAccessibleName('2 nouvelles Touche pour décapsuler')
    expect(screen.getByRole('dialog', { name: 'Ça a bougé\u00a0!' })).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Ça a bougé\u00a0!' })).toHaveFocus()
    expect(seen()).toEqual([])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('pours what the approvals gave, once the cap is off', async () => {
    const { container, seen } = open({
      notifications: [approval('a'), received('newFollower')],
      earnedExperience: 5,
    })
    const dialog = await uncap()
    expect(screen.getByRole('heading', { name: '+5 XP' })).toHaveFocus()
    expect(within(dialog).getByText('Pipeau')).toBeInTheDocument()
    expect(within(dialog).getByText('Ton ajout est validé')).toBeInTheDocument()
    expect(within(dialog).getByText('Lucas').parentElement).toHaveTextContent('Lucas te suit')
    expect(within(dialog).getByText('Niveau 4')).toBeInTheDocument()
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('tap')
    expect(seen()).toEqual([{ until: '2026-12-24T12:00:00Z' }])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('fills the level, then celebrates the one that is reached and its cap', async () => {
    open({
      progressBefore: progressAt(4),
      progress: progressAt(5, { tier: 'copper', remainingExperience: 48 }),
    })
    await uncap()
    expect(screen.queryByText('Tu passes au niveau 5')).toBeNull()
    fillLevel()
    expect(screen.getByText('Tu passes au niveau 5')).toBeInTheDocument()
    expect(screen.getByText('Capsule Cuivre')).toBeInTheDocument()
    expect(screen.getByText('Encore 48 XP avant le niveau 6.')).toBeInTheDocument()
    fillLevel()
    expect(screen.getByText('Tu passes au niveau 5')).toBeInTheDocument()
  })

  it('speaks of the friends when no experience was earned', async () => {
    open({ notifications: [received('beerTasted')], earnedExperience: 0 })
    await uncap()
    expect(screen.getByRole('heading', { name: 'On parle de toi\u00a0!' })).toBeInTheDocument()
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByRole('button', { name: 'Trop bien' })).toBeInTheDocument()
  })

  it('says how many more there are', async () => {
    const gains = ['a', 'b', 'c', 'd', 'e'].map((id) => approval(id))
    open({ notifications: gains, earnedExperience: 25 })
    await uncap()
    expect(screen.getByText('et 2 autres').parentElement).toHaveTextContent('+10 XP')
  })

  it('goes away once taken, and does not come back', async () => {
    open()
    const dialog = await uncap()
    await userEvent.click(screen.getByRole('button', { name: 'Je prends\u00a0!' }))
    const glass = dialog.querySelector('[data-surface]')
    if (glass === null) throw new Error('Nothing was poured.')
    endAnimation(glass)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('stays for the next time when it is put off', async () => {
    const { seen } = open()
    await theCap()
    screen
      .getByRole('dialog')
      .dispatchEvent(new Event('cancel', { bubbles: false, cancelable: true }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(seen()).toEqual([])
  })

  it('says nothing of the experience of an approval that gave none', async () => {
    open({ notifications: [approval('a', 0)], earnedExperience: 0 })
    await uncap()
    expect(screen.getByText('Ton ajout est validé')).toBeInTheDocument()
    expect(screen.queryByText(/XP/)).toBeNull()
  })

  it('is over when the browser closes it by itself', async () => {
    open()
    await uncap()
    act(() => screen.getByRole<HTMLDialogElement>('dialog').close())
    await waitFor(() => expect(screen.queryByRole('dialog', { hidden: true })).toBeNull())
  })

  it('can be put off at a touch', async () => {
    const { seen } = open()
    await theCap()
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(seen()).toEqual([])
  })

  it('opens once, then again for something newer when the member comes back', async () => {
    const older = approval('a')
    const newer = { ...approval('b'), receivedAt: '2026-12-25T12:00:00Z' }
    let notifications = [older]
    open({}, { 'GET /me/recap': () => Response.json(recapWith({ notifications })) })
    await theCap()
    notifications = [newer, older]
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    await longEnough()
    expect(screen.queryByRole('dialog')).toBeNull()
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    expect(await theCap()).toHaveAccessibleName('2 nouvelles Touche pour décapsuler')
  })

  it('never shows what was read before the member went elsewhere', async () => {
    let notifications = [approval('a')]
    stubApi({ 'GET /me/recap': () => Response.json(recapWith({ notifications })) })
    const queryClient = new QueryClient()
    queryClient.setQueryData(RECAP_KEY, {
      recap: recapWith({ notifications }),
      texts: await loadPageTexts(),
    })
    const { rerender } = render(<RecapOnce isDue={false} />, { wrapper: withClient(queryClient) })
    notifications = [
      { ...approval('b'), receivedAt: '2026-12-25T12:00:00Z' },
      received('newFollower'),
    ]
    rerender(<RecapOnce isDue />)
    expect(await theCap()).toHaveAccessibleName('2 nouvelles Touche pour décapsuler')
  })

  it('stays away when nothing is new after all', async () => {
    open({ notifications: [], earnedExperience: 0 })
    await longEnough()
    expect(fetch).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

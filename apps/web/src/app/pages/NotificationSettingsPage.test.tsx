import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { NotificationKind } from '@/shared/api/client'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { forgetNotifyingPhone, stubNotifyingPhone } from '@/shared/test/notifyingPhone'
import { withApp } from '@/shared/test/withApp'
import { NotificationSettingsPage } from './NotificationSettingsPage'

const READ = 'GET /me/notifications/muted'
const MUTE = 'PUT /me/notifications/muted'

const saved = () => new Response(null, { status: 204 })
const muting = (...kinds: readonly NotificationKind[]) => ({ route: MUTE, body: { kinds } })
const kindSwitch = (name: string) => screen.findByRole('switch', { name })
const phoneSwitch = () => screen.findByRole('switch', { name: 'Sur ce téléphone' })

async function open(
  muted: readonly NotificationKind[] = [],
  answer: () => Response | Promise<Response> = saved,
) {
  let kept: unknown = { kinds: muted }
  const requests = stubApi({
    [READ]: () => Response.json(kept),
    [MUTE]: async () => {
      const wanted = writes().at(-1)?.body
      const response = await answer()
      if (response.ok) kept = wanted
      return response
    },
  })
  const writes = () => requests.filter(({ route }) => route === MUTE)
  keepLanguageChoice('fr')
  const router = createMemoryRouter([
    { path: '/', loader: loadPageTexts, Component: NotificationSettingsPage },
  ])
  return { ...render(withApp(<RouterProvider router={router} />)), writes }
}

describe('NotificationSettingsPage', () => {
  beforeEach(() => {
    stubNotifyingPhone({ permission: 'granted', subscribed: true })
  })

  afterEach(() => {
    forgetNotifyingPhone()
    localStorage.clear()
    vi.unstubAllGlobals()
  })

  it('shows what rings, the friends apart from the additions', async () => {
    const { container } = await open(['cheerReceived'])
    const friends = within(await screen.findByRole('group', { name: 'Tes amis' }))
    expect(friends.getAllByRole('switch').map((control) => control.ariaLabel)).toEqual([
      'Quelqu’un te suit',
      'On trinque avec toi',
      'On t’envoie une bière',
      'On goûte ta bière',
    ])
    const additions = within(screen.getByRole('group', { name: 'Tes ajouts' }))
    expect(additions.getAllByRole('switch').map((control) => control.ariaLabel)).toEqual([
      'Ton ajout est validé',
      'Ta photo est validée',
      'Ton info est validée',
    ])
    expect(await phoneSwitch()).toBeChecked()
    expect(await kindSwitch('On trinque avec toi')).not.toBeChecked()
    expect(await kindSwitch('Quelqu’un te suit')).toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('mutes one kind and keeps the others as they were', async () => {
    const { writes } = await open(['cheerReceived'])
    await userEvent.click(await kindSwitch('Ta photo est validée'))
    expect(await kindSwitch('Ta photo est validée')).not.toBeChecked()
    await waitFor(() => expect(writes()).toEqual([muting('cheerReceived', 'photoApproved')]))
  })

  it('lets a muted kind ring again', async () => {
    const { writes } = await open(['cheerReceived', 'newFollower'])
    await userEvent.click(await kindSwitch('On trinque avec toi'))
    await waitFor(() => expect(writes()).toEqual([muting('newFollower')]))
    expect(await kindSwitch('On trinque avec toi')).toBeChecked()
  })

  it('sends two quick choices one after the other, the second with the first', async () => {
    const { promise, release } = heldAnswer()
    const { writes } = await open([], () => (writes().length === 1 ? promise : saved()))
    await userEvent.click(await kindSwitch('Quelqu’un te suit'))
    await userEvent.click(await kindSwitch('On trinque avec toi'))
    expect(await kindSwitch('Quelqu’un te suit')).not.toBeChecked()
    expect(await kindSwitch('On trinque avec toi')).not.toBeChecked()
    expect(writes()).toEqual([muting('newFollower')])
    release(saved())
    await waitFor(() =>
      expect(writes()).toEqual([muting('newFollower'), muting('newFollower', 'cheerReceived')]),
    )
  })

  it('goes back and says so when the choice is not kept', async () => {
    await open([], refusal(500, 'unexpected'))
    await userEvent.click(await kindSwitch('Quelqu’un te suit'))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await waitFor(async () => expect(await kindSwitch('Quelqu’un te suit')).toBeChecked())
  })

  it('waits for the phone before it offers the kinds', async () => {
    stubNotifyingPhone()
    await open()
    expect(await phoneSwitch()).not.toBeChecked()
    await waitFor(async () => expect(await kindSwitch('Quelqu’un te suit')).toBeDisabled())
    expect(await kindSwitch('Ton ajout est validé')).toBeDisabled()
  })

  it('still sets the other devices from one that cannot ring', async () => {
    forgetNotifyingPhone()
    const { writes } = await open()
    await userEvent.click(await kindSwitch('Quelqu’un te suit'))
    await waitFor(() => expect(writes()).toEqual([muting('newFollower')]))
    expect(screen.queryByRole('switch', { name: 'Sur ce téléphone' })).not.toBeInTheDocument()
  })

  it('says that a muted kind stays in the bell', async () => {
    await open()
    await userEvent.click(
      await screen.findByRole('button', { name: 'En savoir plus : Notifications' }),
    )
    expect(screen.getByText(/tu la retrouves dans la cloche/)).toBeInTheDocument()
  })
})

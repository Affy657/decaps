import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { refusal, stubApi } from '@/shared/test/answers'
import { forgetNotifyingPhone, stubNotifyingPhone } from '@/shared/test/notifyingPhone'
import { withApp } from '@/shared/test/withApp'
import { NotificationSetting } from './NotificationSetting'

const DEVICE = {
  address: 'https://web.push.apple.com/device',
  publicKey: 'public-key',
  secret: 'secret',
}
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'

const empty = () => new Response(null, { status: 204 })
const findSwitch = () => screen.findByRole('switch', { name: 'Sur ce téléphone' })

function open() {
  keepLanguageChoice('fr')
  const router = createMemoryRouter([
    { path: '/', loader: loadPageTexts, Component: NotificationSetting },
  ])
  return render(withApp(<RouterProvider router={router} />))
}

afterEach(() => {
  forgetNotifyingPhone()
  vi.restoreAllMocks()
})

describe('NotificationSetting', () => {
  it('asks the phone, then gives its address to the server', async () => {
    const { pushManager, notification } = stubNotifyingPhone()
    const requests = stubApi({
      'GET /me/push-key': () => Response.json({ key: 'server-key' }),
      'PUT /me/device': empty,
    })
    const { container } = open()
    expect(await findSwitch()).not.toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(await findSwitch())
    await waitFor(() => expect(requests.at(-1)).toEqual({ route: 'PUT /me/device', body: DEVICE }))
    expect(await findSwitch()).toBeChecked()
    expect(notification.requestPermission).toHaveBeenCalledOnce()
    expect(pushManager.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: 'server-key',
    })
  })

  it('turns them off on the server and on the phone', async () => {
    const { subscription } = stubNotifyingPhone({ permission: 'granted', subscribed: true })
    const requests = stubApi({ 'DELETE /me/device': empty })
    open()
    expect(await findSwitch()).toBeChecked()
    await userEvent.click(await findSwitch())
    await waitFor(() => expect(subscription.unsubscribe).toHaveBeenCalledOnce())
    await waitFor(async () => expect(await findSwitch()).not.toBeChecked())
    expect(requests).toEqual([{ route: 'DELETE /me/device', body: null }])
  })

  it('says what to do when the phone blocks them', async () => {
    stubNotifyingPhone({ answer: 'denied' })
    const requests = stubApi({})
    open()
    await userEvent.click(await findSwitch())
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Les notifications sont bloquées. Autorise-les pour Décaps’ dans les réglages de ton téléphone.',
    )
    expect(await findSwitch()).not.toBeChecked()
    expect(requests).toEqual([])
  })

  it('stays off without a word when the question of the phone is left unanswered', async () => {
    const { pushManager } = stubNotifyingPhone({ answer: 'default' })
    stubApi({})
    open()
    await userEvent.click(await findSwitch())
    await waitFor(async () => expect(await findSwitch()).not.toBeChecked())
    expect(pushManager.subscribe).not.toHaveBeenCalled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('stays off when the server refuses the phone', async () => {
    const { subscription } = stubNotifyingPhone()
    stubApi({
      'GET /me/push-key': () => Response.json({ key: 'server-key' }),
      'PUT /me/device': refusal(400, 'unexpected'),
    })
    open()
    await userEvent.click(await findSwitch())
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(await findSwitch()).not.toBeChecked()
    expect(subscription.unsubscribe).toHaveBeenCalledOnce()
  })

  it('is off when the phone took its permission back', async () => {
    stubNotifyingPhone({ permission: 'denied', subscribed: true })
    open()
    expect(await findSwitch()).not.toBeChecked()
  })

  it('leads to the installation on an iPhone, which wants the app first', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(IPHONE)
    open()
    await userEvent.click(await screen.findByRole('button', { name: 'Sur ce téléphone' }))
    expect(screen.getByRole('dialog', { name: 'Installer Décaps’' })).toHaveTextContent(
      'Sur iPhone, installe d’abord l’appli depuis Safari pour recevoir des notifications.',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Compris' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it.each([
    ['a browser without notifications', () => undefined],
    ['a browser that has not kept the app', () => stubNotifyingPhone({ registered: false })],
  ])('has nothing to say on %s', async (_, prepare) => {
    prepare()
    const { container } = open()
    await new Promise((resolve) => setTimeout(resolve))
    expect(container).toBeEmptyDOMElement()
  })
})

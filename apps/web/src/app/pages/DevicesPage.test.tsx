import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { OwnSession } from '@/shared/api/client'
import { keepLanguageChoice, type Language } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { DevicesPage } from './DevicesPage'

const THIS_ONE: OwnSession = {
  id: 'this-one',
  system: 'iphone',
  browser: 'safari',
  openedAt: '2026-12-01T12:00:00Z',
  lastUsedOn: '2026-12-28',
  isCurrent: true,
}

const COMPUTER: OwnSession = {
  id: 'computer',
  system: 'windows',
  browser: 'chrome',
  openedAt: '2026-12-12T12:00:00Z',
  lastUsedOn: '2026-12-27',
  isCurrent: false,
}

const TABLET: OwnSession = { ...COMPUTER, id: 'tablet', system: 'ipad', browser: null }

const NO_PASSKEY = { 'GET /me/passkeys': () => Response.json([]) }

async function open(sessions: readonly OwnSession[], language: Language = 'fr') {
  const left = [...sessions]
  const requests = stubApi({
    ...NO_PASSKEY,
    'GET /me/sessions': () => Response.json(left),
    'DELETE /me/sessions': () => {
      left.splice(1)
      return new Response(null, { status: 204 })
    },
    'DELETE /me/sessions/computer': () => {
      left.splice(left.indexOf(COMPUTER), 1)
      return new Response(null, { status: 204 })
    },
  })
  const routes = () =>
    requests.map(({ route }) => route).filter((route) => route !== 'GET /me/passkeys')
  return { ...(await openPage(language)), routes }
}

async function openPage(language: Language = 'fr') {
  keepLanguageChoice(language)
  const router = createMemoryRouter([{ path: '/', loader: loadPageTexts, Component: DevicesPage }])
  const view = render(withApp(<RouterProvider router={router} />, language))
  await screen.findByRole('heading', { level: 1 })
  return view
}

const rows = async () => {
  const list = await screen.findByRole('list', { name: /Appareils connectés|Signed-in devices/ })
  return within(list).getAllByRole('listitem')
}

const askToDisconnect = async () =>
  userEvent.click(await screen.findByRole('button', { name: 'Déconnecter Windows, Chrome' }))

const confirm = () => userEvent.click(screen.getByRole('button', { name: 'Déconnecter' }))

const allOthers = () => screen.queryByRole('button', { name: 'Déconnecter tous les autres' })

describe('DevicesPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-28T15:00:00') })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('names each device, its last visit and the day it signed in', async () => {
    const { container } = await open([THIS_ONE, COMPUTER])
    const [current, computer] = await rows()
    expect(current).toHaveTextContent(/iPhone, Safari.*Cet appareil.*Connecté le 1er décembre/)
    expect(current).not.toHaveTextContent('Dernière visite')
    expect(computer).toHaveTextContent(/Windows, Chrome.*Dernière visite : hier.*le 12 décembre/)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('speaks English too', async () => {
    await open([THIS_ONE, COMPUTER], 'en')
    const [current, computer] = await rows()
    expect(current).toHaveTextContent(/This device.*Signed in on December 1/)
    expect(computer).toHaveTextContent(/Last visit: yesterday.*Signed in on December 12/)
  })

  it.each([
    [{ system: null, browser: null }, 'Appareil inconnu'],
    [{ system: 'android', browser: null }, 'Android'],
    [{ system: null, browser: 'firefox' }, 'Firefox'],
    [{ system: 'macOrIpad', browser: 'safari' }, 'Mac ou iPad, Safari'],
  ] as const)('names a device from what it knows: %o', async (device, name) => {
    await open([{ ...COMPUTER, ...device }])
    expect(await screen.findByRole('button', { name: `Déconnecter ${name}` })).toBeVisible()
  })

  it('leaves out the last visit of a device not seen since the visits are kept', async () => {
    await open([{ ...COMPUTER, lastUsedOn: null }])
    const [row] = await rows()
    expect(row).not.toHaveTextContent('Dernière visite')
  })

  it('never puts a visit in the future, when the day of the server is ahead', async () => {
    await open([{ ...COMPUTER, lastUsedOn: '2026-12-29' }])
    const [row] = await rows()
    expect(row).toHaveTextContent(/Dernière visite : aujourd’hui/)
  })

  it('cannot disconnect the device in my hand', async () => {
    await open([THIS_ONE])
    await rows()
    expect(screen.queryByRole('button', { name: /^Déconnecter/ })).not.toBeInTheDocument()
  })

  it('disconnects a device once confirmed', async () => {
    const { routes } = await open([THIS_ONE, COMPUTER])
    await askToDisconnect()
    expect(screen.getByRole('dialog', { name: 'Déconnecter cet appareil ?' })).toHaveTextContent(
      'Windows, Chrome',
    )
    expect(routes()).toEqual(['GET /me/sessions'])

    await confirm()

    await waitFor(async () => expect(await rows()).toHaveLength(1))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(routes()).toContain('DELETE /me/sessions/computer')
  })

  it('keeps a device when I change my mind', async () => {
    const { routes } = await open([THIS_ONE, COMPUTER])
    await askToDisconnect()
    await userEvent.click(screen.getByRole('button', { name: 'Le garder connecté' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await rows()).toHaveLength(2)
    expect(routes()).toHaveLength(1)
  })

  it('takes away a device that was already gone', async () => {
    stubApi({
      ...NO_PASSKEY,
      'GET /me/sessions': () => Response.json([THIS_ONE, COMPUTER]),
      'DELETE /me/sessions/computer': refusal(404, 'unexpected'),
    })
    await openPage()
    await askToDisconnect()
    await confirm()
    await waitFor(async () => expect(await rows()).toHaveLength(1))
  })

  it('says when a device could not be disconnected, and keeps it', async () => {
    stubApi({
      ...NO_PASSKEY,
      'GET /me/sessions': () => Response.json([THIS_ONE, COMPUTER]),
      'DELETE /me/sessions/computer': refusal(500, 'unexpected'),
    })
    await openPage()
    await askToDisconnect()
    await confirm()
    expect(await screen.findByRole('alert')).toBeVisible()
    expect(screen.getByRole('dialog')).toBeVisible()
  })

  it('disconnects all the other devices once confirmed', async () => {
    const { routes } = await open([THIS_ONE, COMPUTER, TABLET])
    await rows()
    await userEvent.click(screen.getByRole('button', { name: 'Déconnecter tous les autres' }))
    const question = screen.getByRole('dialog', { name: 'Déconnecter tous les autres appareils ?' })
    expect(question).toHaveTextContent('sur 2 autres appareils')
    expect(await axe(question)).toHaveNoViolations()
    expect(routes()).toHaveLength(1)

    await confirm()

    await waitFor(async () => expect(await rows()).toHaveLength(1))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(routes()).toEqual(['GET /me/sessions', 'DELETE /me/sessions'])
    expect(allOthers()).not.toBeInTheDocument()
  })

  it('keeps all the devices when I change my mind', async () => {
    const { routes } = await open([THIS_ONE, COMPUTER, TABLET])
    await rows()
    await userEvent.click(screen.getByRole('button', { name: 'Déconnecter tous les autres' }))
    await userEvent.click(screen.getByRole('button', { name: 'Les garder connectés' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(routes()).toHaveLength(1)
  })

  it('says when the other devices could not be disconnected, and keeps them', async () => {
    stubApi({
      ...NO_PASSKEY,
      'GET /me/sessions': () => Response.json([THIS_ONE, COMPUTER, TABLET]),
      'DELETE /me/sessions': refusal(500, 'unexpected'),
    })
    await openPage()
    await rows()
    await userEvent.click(screen.getByRole('button', { name: 'Déconnecter tous les autres' }))
    await confirm()
    expect(await screen.findByRole('alert')).toBeVisible()
    expect(screen.getByRole('dialog')).toBeVisible()
    expect(document.querySelectorAll('li')).toHaveLength(3)
  })

  it('offers to disconnect all the others only when there are several', async () => {
    await open([THIS_ONE, COMPUTER])
    await rows()
    expect(allOthers()).not.toBeInTheDocument()
  })
})

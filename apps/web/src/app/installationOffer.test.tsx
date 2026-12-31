import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { watchInstallationOffer } from '@/features/account/installation'
import {
  expectInstallationOffer,
  isInstallationOfferDue,
} from '@/features/account/installationOffer'
import { expectPasskeyOffer } from '@/features/account/passkeyOffer'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { forgetPasskeyPhone, stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { withApp } from '@/shared/test/withApp'
import { expectWelcomeTour } from '@/shared/welcomeTour'
import { routes } from './routes'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) Version/26.1 Safari/604.1'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 10) Chrome/150.0.0.0 Mobile Safari/537.36'
const TITLE = 'Garde Décaps’ sous la main'
const PASSKEY_OFFER = 'Te connecter sans code ?'
const STRIKE = {
  id: 'strike',
  reason: 'fakeBeer',
  beerName: 'Canular',
  expiresAt: '2027-06-01T12:00:00Z',
  additionsBlockedUntil: null,
  suspends: false,
  rank: 1,
  isAcknowledged: false,
}

const openedWith = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)

function openAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container, unmount } = render(withApp(<RouterProvider router={router} />))
  return { container, unmount, router }
}

const offerInstallation = () => {
  const prompt = vi.fn(() => Promise.resolve())
  act(() => {
    window.dispatchEvent(
      Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt }),
    )
  })
  return prompt
}

const popUp = () => screen.findByRole('dialog', { name: TITLE })
const press = (name: string) => userEvent.click(screen.getByRole('button', { name }))
const nothingOpens = async () => {
  await screen.findByRole('navigation')
  await act(() => new Promise((resolve) => setTimeout(resolve, 300)))
  expect(screen.queryByRole('dialog')).toBeNull()
}

const stubMember = (strikes: readonly unknown[] = []) =>
  stubApi({
    'GET /me': () => Response.json(SAMPLE_PROFILE),
    'GET /me/strikes': () => Response.json(strikes),
  })

beforeAll(watchInstallationOffer)

describe('the window that offers to install the app', () => {
  beforeEach(() => {
    keepLanguageChoice('fr')
    openedWith(ANDROID)
    expectInstallationOffer()
    stubMember()
  })

  afterEach(() => {
    forgetPasskeyPhone()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('installs the app at a touch, for good', async () => {
    const prompt = offerInstallation()
    const { container, unmount } = openAt('/app/collection')
    expect(await popUp()).toBeVisible()
    expect(screen.getByRole('heading', { name: TITLE })).toHaveFocus()
    expect((await axe(container)).violations).toEqual([])
    await press('Installer')
    expect(prompt).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).toBeNull()
    unmount()
    openAt('/app/collection')
    await nothingOpens()
  })

  it.each([['Plus tard'], ['Fermer']])('goes away with « %s »', async (name) => {
    openAt('/app/collection')
    await popUp()
    await press(name)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(isInstallationOfferDue()).toBe(false)
  })

  it('goes away with the back button of the phone', async () => {
    openAt('/app/collection')
    const dialog = await popUp()
    act(() => {
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
    })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(isInstallationOfferDue()).toBe(false)
  })

  it('shows the steps on an iPhone, which no page can install on', async () => {
    openedWith(IPHONE)
    openAt('/app/collection')
    await popUp()
    await press('Voir comment faire')
    expect(await screen.findByRole('dialog', { name: 'Installer Décaps’' })).toHaveTextContent(
      'Choisis « Sur l’écran d’accueil »',
    )
    expect(screen.queryByRole('dialog', { name: TITLE })).toBeNull()
    await press('Compris')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('waits for the end of the tour, then for the collection', async () => {
    expectWelcomeTour()
    const { router } = openAt('/app/friends/search')
    await screen.findByRole('heading', { name: 'Scanne tes bières' })
    expect(screen.queryByRole('dialog')).toBeNull()
    await press('Passer')
    await screen.findByRole('heading', { level: 1 })
    expect(screen.queryByRole('dialog')).toBeNull()
    await act(() => router.navigate('/app/collection'))
    expect(await popUp()).toBeVisible()
  })

  it('leaves the passkey for the next opening', async () => {
    stubPasskeyPhone()
    expectPasskeyOffer()
    const first = openAt('/app/collection')
    await popUp()
    await press('Plus tard')
    await nothingOpens()
    first.unmount()
    openAt('/app/collection')
    expect(await screen.findByRole('dialog', { name: PASSKEY_OFFER })).toBeVisible()
  })

  it('lets a strike speak first', async () => {
    stubMember([STRIKE])
    openAt('/app/collection')
    expect(await screen.findByRole('dialog')).toBeVisible()
    expect(screen.queryByRole('dialog', { name: TITLE })).toBeNull()
  })
})

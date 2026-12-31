import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { heldAnswer, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const LUCAS = { username: 'Lucas', badgeColor: 'green', beerCount: 41, formatCount: 52 }
const INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148 Instagram 390.0'
const MESSENGER =
  'Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) Mobile [FB_IAB/Orca-Android;FBAV/500.0]'
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Version/18.5 Safari/604.1'
const PATIENCE_MS = 2000

const openedWith = (userAgent: string) =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)

function openAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container, unmount } = render(withApp(<RouterProvider router={router} />))
  return {
    container,
    unmount,
    address: () => router.state.location.pathname + router.state.location.search,
  }
}

const exitTitle = () => screen.findByRole('heading', { name: 'Par ici la sortie !' })

function hidePage(isHidden: boolean) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(isHidden ? 'hidden' : 'visible')
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

async function touchTheWayOut(name: string) {
  const link = await screen.findByRole('link', { name })
  vi.useFakeTimers()
  link.addEventListener('click', (event) => event.preventDefault())
  fireEvent.click(link)
}

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

describe('the page that leads out of the browser of an app', () => {
  beforeEach(() => {
    keepLanguageChoice('fr')
    openedWith(INSTAGRAM)
    stubApi({ 'GET /me': visitor, 'GET /profiles/Lucas': () => Response.json(LUCAS) })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('opens the invitation of a friend in Safari, without losing it', async () => {
    const address = `${location.origin}/Lucas?invitation=secret`
    const { container } = openAt('/Lucas?invitation=secret')
    await exitTitle()
    expect(
      screen.getByText(
        'Dans Instagram, pas de connexion Google ni d’appli à installer. Ton invitation te suit.',
      ),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ouvrir dans Safari' })).toHaveAttribute(
      'href',
      `instagram://extbrowser/?url=${encodeURIComponent(address)}`,
    )
    expect(await screen.findByText('L')).toBeVisible()
    expect((await axe(container)).violations).toEqual([])
  })

  it('opens the home in the browser of an Android phone, without a word on an invitation that nobody sent', async () => {
    openedWith(MESSENGER)
    openAt('/')
    await exitTitle()
    expect(
      screen.getByText('Dans Messenger, pas de connexion Google ni d’appli à installer.'),
    ).toBeVisible()
    expect(screen.getByRole('link', { name: 'Ouvrir dans le navigateur' })).toHaveAttribute(
      'href',
      `intent://${location.host}/#Intent;scheme=http;end`,
    )
  })

  it.each(['/', '/Lucas'])('never shows in a real browser, at %s', async (path) => {
    openedWith(SAFARI)
    openAt(path)
    await screen.findByRole('link', { name: 'Recevoir un code par email' })
    expect(screen.queryByText('Par ici la sortie !')).toBeNull()
  })

  it('leads a member straight to the collection', async () => {
    localStorage.setItem('invitation', 'secret')
    const me = heldAnswer()
    stubApi({ 'GET /me': () => me.promise })
    const { address } = openAt('/')
    await waitFor(() => expect(address()).toBe('/?invitation=secret'))
    expect(screen.queryByText('Par ici la sortie !')).toBeNull()
    me.release(Response.json(SAMPLE_PROFILE))
    await waitFor(() => expect(address()).toBe('/app/collection'))
  })

  it('lets a visitor stay, and does not ask again', async () => {
    const first = openAt('/Lucas')
    await userEvent.click(await screen.findByRole('button', { name: 'Rester ici' }))
    expect(await screen.findByRole('heading', { name: 'Lucas t’invite' })).toHaveFocus()
    first.unmount()
    openAt('/')
    await screen.findByRole('link', { name: 'Recevoir un code par email' })
    expect(screen.queryByText('Par ici la sortie !')).toBeNull()
  })

  it('shows the way by hand when the app keeps the page', async () => {
    openAt('/')
    await touchTheWayOut('Ouvrir dans Safari')
    await wait(PATIENCE_MS - 1)
    expect(screen.queryByRole('dialog')).toBeNull()
    await wait(1)
    const sheet = within(screen.getByRole('dialog', { name: 'Instagram te retient' }))
    expect(sheet.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([
      '1Touche les trois points, en haut de l’écran',
      '2Choisis « Ouvrir dans le navigateur »',
    ])
    fireEvent.click(sheet.getByRole('button', { name: 'Fermer' }))
    vi.useRealTimers()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  it('says nothing more once the real browser is in front', async () => {
    openAt('/')
    await touchTheWayOut('Ouvrir dans Safari')
    hidePage(true)
    await wait(PATIENCE_MS)
    hidePage(false)
    await wait(PATIENCE_MS)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('copies the link, invitation included', async () => {
    const user = userEvent.setup()
    openAt('/Lucas?invitation=secret')
    await user.click(await screen.findByRole('button', { name: 'Copier le lien' }))
    expect(await screen.findByText('Lien copié. Colle-le dans Safari.')).toBeVisible()
    expect(await navigator.clipboard.readText()).toBe(`${location.origin}/Lucas?invitation=secret`)
  })

  it('says when the app refuses to copy the link', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('refused'))
    openAt('/Lucas?invitation=secret')
    await user.click(await screen.findByRole('button', { name: 'Copier le lien' }))
    expect(await screen.findByText('Le lien n’a pas été copié. Réessaie.')).toBeVisible()
  })
})

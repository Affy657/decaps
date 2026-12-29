import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '@/shared/api/queryClient'
import { chooseFeedback, isFeedbackOn } from '@/shared/feedback/feedbackChoice'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { currentSimulation, startSimulation, stopSimulation } from '@/shared/simulation/simulation'
import { SAMPLE_PROFILE, stubApi } from '@/shared/test/answers'
import { withTexts } from '@/shared/test/withTexts'
import { chooseTheme, shownThemeChoice } from '@/shared/theme'
import { App } from './App'
import { routes } from './routes'

const OPEN = 'Tester un cas'
const STOP = 'Arrêter le test'

const button = (name: string) => screen.findByRole('button', { name })

function openAt(address: string, { isAdmin }: { readonly isAdmin: boolean }) {
  const requests = stubApi({
    'GET /me': () => Response.json({ ...SAMPLE_PROFILE, isAdmin }),
    'GET /me/strikes': () => Response.json([]),
    'GET /me/followers': () => Response.json([]),
    'GET /me/following': () => Response.json([]),
  })
  const router = createMemoryRouter(routes, { initialEntries: [address] })
  const onError = vi.fn()
  render(withTexts(<App queryClient={createQueryClient()} router={router} onError={onError} />))
  return { requests, onError, path: () => router.state.location.pathname }
}

async function simulate(place: string, name: string) {
  await userEvent.click(await button(OPEN))
  const sheet = within(await screen.findByRole('dialog', { name: OPEN }))
  await userEvent.click(sheet.getByRole('button', { name: place }))
  await userEvent.click(sheet.getByRole('button', { name }))
}

async function stopTheTest() {
  await userEvent.click(await button(OPEN))
  await userEvent.click(await button(STOP))
}

describe('the test button', () => {
  beforeEach(() => {
    keepLanguageChoice('fr')
    vi.stubGlobal('scrollTo', vi.fn())
  })

  afterEach(() => {
    stopSimulation()
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('stays out of sight of a member', async () => {
    openAt('/app/friends/followers', { isAdmin: false })
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: OPEN })).not.toBeInTheDocument()
  })

  it('shows the admin what a suspended member sees, then comes back', async () => {
    const { path, requests } = openAt('/app/friends/followers', { isAdmin: true })
    await simulate('Compte', 'Compte suspendu')
    expect(
      await screen.findByRole('heading', { name: 'Ton compte est suspendu' }),
    ).toBeInTheDocument()
    await userEvent.click(await button('Se déconnecter'))
    expect(await screen.findByRole('link', { name: 'Recevoir un code par email' })).toBeVisible()
    await stopTheTest()
    await waitFor(() => expect(path()).toBe('/app/friends/followers'))
    await userEvent.click(await button(OPEN))
    expect(screen.queryByRole('button', { name: STOP })).not.toBeInTheDocument()
    expect(requests.filter(({ route }) => !route.startsWith('GET'))).toEqual([])
  })

  it('gives back the theme, the sounds and the language chosen before the test', async () => {
    openAt('/app/friends/followers', { isAdmin: true })
    await simulate('Arrivée', 'Sans invitation')
    chooseTheme('dark')
    chooseFeedback('sounds', false)
    await userEvent.click(await screen.findByRole('link', { name: 'Recevoir un code par email' }))
    await stopTheTest()
    await waitFor(() => expect(currentSimulation()).toBeNull())
    expect(shownThemeChoice()).toBe('phone')
    expect(isFeedbackOn('sounds')).toBe(true)
  })

  it.each([
    ['Amis', 'Sans réseau, classement gardé'],
    ['Amis', 'Sans réseau, collection d’un ami gardée'],
    ['Actualité', 'Sans réseau, actualité gardée'],
    ['Collection', 'Sans réseau, bière d’un ami gardée'],
  ])('shows a screen of %s from memory: %s', async (place, name) => {
    openAt('/app/friends/followers', { isAdmin: true })
    await simulate(place, name)
    expect(await screen.findByText(/^De mémoire/)).toBeInTheDocument()
  })

  it('names the days of an activity from memory as they are now', async () => {
    openAt('/app/friends/followers', { isAdmin: true })
    await simulate('Actualité', 'Sans réseau, actualité gardée')
    expect(await screen.findByText('Hier')).toBeInTheDocument()
    expect(screen.queryByText('Demain')).toBeNull()
  })

  it('first lists the cases of the screen it is on', async () => {
    openAt('/app/friends/followers', { isAdmin: true })
    await userEvent.click(await button(OPEN))
    const sheet = within(await screen.findByRole('dialog', { name: OPEN }))
    expect(sheet.getByRole('button', { name: 'Amis' })).toHaveAttribute('aria-pressed', 'true')
    expect(sheet.getByRole('button', { name: 'Aucun ami' })).toBeInTheDocument()
  })

  it('goes from one case to the next, and still comes back to the start', async () => {
    const { path } = openAt('/app/friends/followers', { isAdmin: true })
    await simulate('Compte', 'Compte suspendu')
    await screen.findByRole('heading', { name: 'Ton compte est suspendu' })
    await simulate('Arrivée', 'Sans invitation')
    expect(await screen.findByRole('link', { name: 'Recevoir un code par email' })).toBeVisible()
    await stopTheTest()
    await waitFor(() => expect(path()).toBe('/app/friends/followers'))
  })

  it('shows the error page without reporting an error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { onError } = openAt('/app/friends/followers', { isAdmin: true })
    await simulate('Appli', 'L’appli plante')
    expect(await button('Recharger')).toBeInTheDocument()
    expect(onError).not.toHaveBeenCalled()
  })

  it('leaves the notifications of the phone alone', async () => {
    startSimulation({ path: '/app' })
    const { areNotificationsOn } = await import('@/features/account/deviceNotifications')
    vi.stubGlobal('PushManager', vi.fn())
    vi.stubGlobal('Notification', { permission: 'granted' })
    expect(await areNotificationsOn()).toBeNull()
  })
})

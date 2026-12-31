import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { chooseEmbeddedBrowser } from '@/features/account/embeddedBrowser'
import { keepSignUp } from '@/features/account/signUp'
import { refusal, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const LUCAS = { username: 'Lucas', badgeColor: 'green', beerCount: 41, formatCount: 52 }

function openAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container } = render(withApp(<RouterProvider router={router} />))
  return { container, address: () => router.state.location.pathname + router.state.location.search }
}

const INSTAGRAM =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) Mobile/15E148 Instagram 390.0'

const stubLink = (lucas: () => Response) =>
  stubApi({ 'GET /me': visitor, 'GET /profiles/lucas': lucas, 'GET /profiles/Lucas': lucas })

describe('the link of a profile', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('invites a visitor in the name of the member', async () => {
    stubLink(() => Response.json(LUCAS))
    localStorage.setItem('invitation', 'secret')
    const { container } = openAt('/lucas')
    expect(await screen.findByRole('heading', { name: 'Lucas t’invite' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '41 bières, et toi ?' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Recevoir un code par email' })).toBeInTheDocument()
    expect(screen.queryByText(/le lien d’invitation/)).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('already names who invites while the profile loads', async () => {
    stubApi({
      'GET /me': visitor,
      'GET /profiles/Lucas': async () => new Promise<Response>(() => undefined),
    })
    const { container } = openAt('/Lucas')
    expect(await screen.findByRole('heading', { name: 'Lucas t’invite' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Chargement')
    expect(localStorage.getItem('inviter')).toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('tells a visitor without an invitation how to join the beta', async () => {
    stubLink(() => Response.json({ ...LUCAS, beerCount: 0 }))
    openAt('/lucas')
    expect(await screen.findByRole('heading', { name: 'Lucas t’invite' })).toBeInTheDocument()
    expect(screen.queryByText(/et toi/)).not.toBeInTheDocument()
    expect(screen.getByText(/demande aussi le lien d’invitation à Lucas/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'J’ai une invitation' })).toBeInTheDocument()
  })

  it('keeps the invitation that comes with the link', async () => {
    stubLink(() => Response.json(LUCAS))
    const { address } = openAt('/Lucas?invitation=secret')
    await screen.findByRole('heading', { name: 'Lucas t’invite' })
    expect(address()).toBe('/Lucas')
    expect(localStorage.getItem('invitation')).toBe('secret')
  })

  it.each([
    ['that the link brings', '/Lucas?invitation=secret', null],
    ['that the phone kept', '/Lucas', 'secret'],
  ])(
    'leaves the invitation %s in the address inside Instagram, for the browser that opens it next',
    async (_, path, kept) => {
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(INSTAGRAM)
      chooseEmbeddedBrowser()
      if (kept !== null) localStorage.setItem('invitation', kept)
      stubLink(() => Response.json(LUCAS))
      const { address } = openAt(path)
      await screen.findByRole('heading', { name: 'Lucas t’invite' })
      expect(address()).toBe('/Lucas?invitation=secret')
      expect(localStorage.getItem('invitation')).toBe('secret')
    },
  )

  it('says when nobody has this name', async () => {
    stubLink(refusal(404, 'unknownMember'))
    openAt('/lucas')
    expect(
      await screen.findByRole('heading', { name: 'Ce membre n’existe pas' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/')
  })

  it('still lets people in when the server does not say who invites', async () => {
    stubLink(refusal(400, 'unexpected'))
    openAt('/lucas?account=yes')
    expect(await screen.findByRole('heading', { name: "Décaps'" })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Continuer avec Google' })).toBeInTheDocument()
  })

  it.each([
    ['/lucas', '/app/members/lucas'],
    ['/adrien', '/app/profile'],
  ])('takes a member from %s to %s', async (link, destination) => {
    stubApi({ 'GET /me': () => Response.json(SAMPLE_PROFILE) })
    const { address } = openAt(link)
    await waitFor(() => expect(address()).toBe(destination))
  })

  it('leads a new member to the one who invited them, once', async () => {
    stubApi({
      'GET /me': visitor,
      'GET /profiles/lucas': () => Response.json(LUCAS),
      'POST /me': () => Response.json(SAMPLE_PROFILE),
    })
    keepSignUp()
    localStorage.setItem('inviter', 'Lucas')
    const { address } = openAt('/app/new-profile')
    await userEvent.type(await screen.findByLabelText('Pseudo'), 'Adrien')
    await userEvent.click(screen.getByRole('checkbox'))
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon profil' }))
    await waitFor(() => expect(address()).toBe('/app/members/Lucas'))
    expect(localStorage.getItem('inviter')).toBeNull()
  })

  it('leads there after a return from Google too', async () => {
    let isSignedIn = false
    stubApi({
      'GET /me': () => (isSignedIn ? Response.json(SAMPLE_PROFILE) : visitor()),
      'POST /auth/google/sessions': () => {
        isSignedIn = true
        return Response.json({ profileNeeded: false })
      },
    })
    localStorage.setItem('google-screen-key', 'key')
    localStorage.setItem('inviter', 'Lucas')
    const { address } = openAt('/app/sign-in/google?code=received')
    await waitFor(() => expect(address()).toBe('/app/members/Lucas'))
  })

  it('remembers who invites', async () => {
    stubLink(() => Response.json(LUCAS))
    openAt('/lucas')
    await screen.findByRole('heading', { name: 'Lucas t’invite' })
    expect(localStorage.getItem('inviter')).toBe('Lucas')
  })
})

import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { keepKnownPasskey, knownPasskey } from '@/features/account/knownPasskey'
import { expectPasskeyOffer, isPasskeyOfferDue } from '@/features/account/passkeyOffer'
import { keepPendingCode, readPendingCode } from '@/features/account/pendingCode'
import { isSigningUp, keepSignUp } from '@/features/account/signUp'
import type { OwnStrike } from '@/shared/api/client'
import { refusal, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { forgetPasskeyPhone, stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const OFFER = 'La prochaine fois, sans code ?'
const CREATE = 'Créer une passkey'

const STRIKE: OwnStrike = {
  id: 'strike',
  rank: 1,
  reason: 'offensiveContent',
  beerName: null,
  expiresAt: '2027-12-24T12:00:00Z',
  additionsBlockedUntil: null,
  suspends: false,
  isAcknowledged: false,
}

const profile = () => Response.json(SAMPLE_PROFILE)
const done = () => new Response(null, { status: 204 })
const opened = (profileNeeded: boolean) => () => Response.json({ profileNeeded })

const creating = {
  'POST /me/passkeys/challenges': () =>
    Response.json({
      challenge: 'AQID',
      memberHandle: 'BAUG',
      username: 'Adrien',
      knownCredentials: [],
    }),
  'POST /me/passkeys': done,
}

const member = { 'GET /me': profile, 'GET /me/strikes': () => Response.json([]) }

type Answers = Parameters<typeof stubApi>[0]

function openAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container } = render(withApp(<RouterProvider router={router} />))
  return { container, address: () => router.state.location.pathname }
}

function openAsVisitor(answers: Answers = {}) {
  const session = { isOpen: false }
  const opening = Object.fromEntries(
    ['POST /auth/passkeys/sessions', 'POST /auth/sessions', 'POST /auth/google/sessions'].map(
      (route) => [
        route,
        () => {
          session.isOpen = true
          return opened(false)()
        },
      ],
    ),
  )
  return stubApi({
    'GET /me': () => (session.isOpen ? profile() : visitor()),
    'GET /me/strikes': member['GET /me/strikes'],
    'POST /auth/passkeys/challenges': () => Response.json({ challenge: 'AQID' }),
    ...opening,
    ...answers,
  })
}

const button = (name: string) => screen.findByRole('button', { name })

afterEach(() => {
  forgetPasskeyPhone()
  localStorage.clear()
})

describe('the passkey of the home', () => {
  it('comes first on a phone that knows one, and opens the collection', async () => {
    stubPasskeyPhone()
    keepKnownPasskey('_---')
    keepPendingCode('prenom@exemple.fr', false, 'key')
    keepSignUp()
    localStorage.setItem('passkey-offer', 'due')
    openAsVisitor()
    const { address, container } = openAt('/')
    const passkey = await button('Utiliser ma passkey')
    const google = screen.getByRole('link', { name: 'Continuer avec Google' })
    expect(passkey.compareDocumentPosition(google)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(await axe(container)).toHaveNoViolations()

    await userEvent.click(passkey)

    await waitFor(() => expect(address()).toBe('/app/collection'))
    expect(readPendingCode()).toBeNull()
    expect(isSigningUp()).toBe(false)
    await expect(screen.findByRole('dialog', { name: OFFER }, { timeout: 500 })).rejects.toThrow(
      'Unable to find',
    )
  })

  it('stays behind the other ways on a phone that knows none', async () => {
    stubPasskeyPhone()
    openAsVisitor()
    const { address } = openAt('/')
    const passkey = await button('J’ai déjà une passkey')
    const email = screen.getByRole('link', { name: 'Recevoir un code par email' })
    expect(email.compareDocumentPosition(passkey)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    await userEvent.click(passkey)
    await waitFor(() => expect(address()).toBe('/app/collection'))
    expect(knownPasskey()).toBe('_---')
  })

  it('is not there on a phone without passkeys', async () => {
    openAsVisitor()
    openAt('/')
    await screen.findByRole('link', { name: 'Recevoir un code par email' })
    expect(screen.queryByRole('button', { name: /passkey/ })).not.toBeInTheDocument()
  })

  it('says nothing when the person gives up', async () => {
    const phone = stubPasskeyPhone()
    phone.get.mockRejectedValue(new DOMException('refused', 'NotAllowedError'))
    openAsVisitor()
    const { address } = openAt('/')
    await userEvent.click(await button('J’ai déjà une passkey'))
    await waitFor(() => expect(phone.get).toHaveBeenCalled())
    await waitFor(async () => expect(await button('J’ai déjà une passkey')).toBeEnabled())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(address()).toBe('/')
  })

  it.each([
    ['unknownPasskey', 'Cette passkey n’ouvre plus aucun compte. Reçois plutôt un code par email.'],
    ['passkeyRefused', 'La passkey n’a pas marché. Réessaie, ou reçois un code par email.'],
  ])('says why it opened nothing: %s', async (code, text) => {
    stubPasskeyPhone()
    keepKnownPasskey('_---')
    openAsVisitor({ 'POST /auth/passkeys/sessions': refusal(400, code) })
    openAt('/')
    await userEvent.click(await button('Utiliser ma passkey'))
    expect(await screen.findByRole('alert')).toHaveTextContent(text)
    expect(await button('Utiliser ma passkey')).toBeVisible()
  })
})

describe('the offer of a passkey', () => {
  it('comes after a sign-in by email', async () => {
    stubPasskeyPhone()
    keepPendingCode('prenom@exemple.fr', false, 'key')
    openAsVisitor()
    openAt('/app/sign-in/code')
    await userEvent.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    expect(await screen.findByRole('dialog', { name: OFFER })).toBeVisible()
  })

  it('comes after a sign-in with Google', async () => {
    stubPasskeyPhone()
    localStorage.setItem('google-screen-key', 'key')
    openAsVisitor()
    openAt('/app/sign-in/google?code=received')
    expect(await screen.findByRole('dialog', { name: OFFER })).toBeVisible()
  })

  it('comes after a new profile', async () => {
    stubPasskeyPhone()
    keepSignUp()
    openAsVisitor({ 'POST /me': profile })
    openAt('/app/new-profile')
    await userEvent.type(await screen.findByLabelText('Pseudo'), 'Adrien')
    await userEvent.click(screen.getByRole('checkbox', { name: 'J’ai 18 ans ou plus' }))
    await userEvent.click(await button('Créer mon profil'))
    expect(await screen.findByRole('dialog', { name: OFFER })).toBeVisible()
  })

  it('creates the passkey, then says where to find it', async () => {
    stubPasskeyPhone()
    expectPasskeyOffer()
    const requests = stubApi({ ...member, ...creating })
    openAt('/app/collection')
    const offer = await screen.findByRole('dialog', { name: OFFER })
    expect(await axe(offer)).toHaveNoViolations()
    await userEvent.click(within(offer).getByRole('button', { name: CREATE }))
    const created = await screen.findByRole('dialog', { name: 'C’est fait' })
    expect(created).toHaveTextContent(
      'Tu retrouveras ta passkey dans les réglages, avec tes appareils.',
    )
    expect(requests.map(({ route }) => route)).toContain('POST /me/passkeys')
    expect(within(created).getByRole('button', { name: 'OK' })).toHaveFocus()
    await userEvent.click(within(created).getByRole('button', { name: 'OK' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it.each(['Plus tard', 'Fermer'])('never comes back after "%s"', async (name) => {
    stubPasskeyPhone()
    expectPasskeyOffer()
    stubApi(member)
    openAt('/app/collection')
    const offer = await screen.findByRole('dialog', { name: OFFER })
    await userEvent.click(within(offer).getByRole('button', { name }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(isPasskeyOfferDue()).toBe(false)
  })

  it('stays open while the passkey is being created', async () => {
    stubPasskeyPhone().create.mockReturnValue(new Promise(() => undefined))
    expectPasskeyOffer()
    stubApi({ ...member, ...creating })
    openAt('/app/collection')
    const offer = await screen.findByRole('dialog', { name: OFFER })
    await userEvent.click(within(offer).getByRole('button', { name: CREATE }))
    expect(within(offer).getByRole('button', { name: 'Plus tard' })).toBeDisabled()
    await userEvent.click(within(offer).getByRole('button', { name: 'Fermer' }))
    expect(isPasskeyOfferDue()).toBe(true)
    expect(offer).toBeVisible()
  })

  it('says that the passkey was not created, and stays open', async () => {
    stubPasskeyPhone().create.mockRejectedValue(new DOMException('refused', 'SecurityError'))
    expectPasskeyOffer()
    stubApi({ ...member, ...creating })
    openAt('/app/collection')
    await userEvent.click(await button(CREATE))
    const offer = screen.getByRole('dialog', { name: OFFER })
    expect(await within(offer).findByRole('alert')).toHaveTextContent(
      'La passkey n’a pas été créée. Réessaie.',
    )
  })

  it('stays open when the member gives up on the screen of the phone', async () => {
    const phone = stubPasskeyPhone()
    phone.create.mockRejectedValue(new DOMException('refused', 'NotAllowedError'))
    expectPasskeyOffer()
    stubApi({ ...member, ...creating })
    openAt('/app/collection')
    await userEvent.click(await button(CREATE))
    await waitFor(() => expect(phone.create).toHaveBeenCalled())
    const offer = screen.getByRole('dialog', { name: OFFER })
    expect(within(offer).queryByRole('alert')).not.toBeInTheDocument()
  })

  it('stays away from a phone that cannot check its owner', async () => {
    stubPasskeyPhone({ canCheckOwner: false })
    expectPasskeyOffer()
    stubApi(member)
    const { address } = openAt('/app/collection')
    await waitFor(() => expect(address()).toBe('/app/collection'))
    await expect(screen.findByRole('dialog', undefined, { timeout: 500 })).rejects.toThrow(
      'Unable to find',
    )
  })

  it('leaves the place to a strike', async () => {
    stubPasskeyPhone()
    expectPasskeyOffer()
    stubApi({ 'GET /me': profile, 'GET /me/strikes': () => Response.json([STRIKE]) })
    openAt('/app/collection')
    await screen.findByRole('dialog', { name: /blâme/i })
    expect(screen.queryByRole('dialog', { name: OFFER })).not.toBeInTheDocument()
    expect(isPasskeyOfferDue()).toBe(true)
  })
})

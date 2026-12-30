import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepKnownPasskey, knownPasskey } from '@/features/account/knownPasskey'
import { keepPendingCode, readPendingCode } from '@/features/account/pendingCode'
import { hashScreenKey } from '@/features/account/screenKey'
import { keepSignUp } from '@/features/account/signUp'
import { readLanguageChoice } from '@/shared/i18n/languages'
import { keepCopy } from '@/shared/api/copies'
import { keepShownNumber, readShownNumber } from '@/shared/shownNumbers'
import { heldAnswer, refusal, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const NO_ACCOUNT = /^Pas encore de compte/
const EMAIL = 'prenom@exemple.fr'
const SCREEN_KEY = 'screen-key'
const NOW = new Date('2026-12-24T20:00:00Z')

const accepted = () => Response.json({ membersOnly: false }, { status: 202 })
const acceptedForMembers = () => Response.json({ membersOnly: true }, { status: 202 })
const profile = () => Response.json(SAMPLE_PROFILE)
const opened = (profileNeeded: boolean) => () => Response.json({ profileNeeded })
const serverDown = () => Promise.reject(new TypeError('Failed to fetch'))
const aMinuteLater = () =>
  new Promise<Response>((resolve) => {
    setTimeout(() => resolve(visitor()), 60_000)
  })

type Answers = Parameters<typeof stubApi>[0]

const stubVisitor = (answers: Answers) => {
  const requests = stubApi({ 'GET /me': visitor, ...answers })
  return (route: string) => requests.filter((request) => request.route === route)
}

function openAt(...path: readonly string[]) {
  const router = createMemoryRouter(routes, {
    initialEntries: [...path],
    initialIndex: path.length - 1,
  })
  const { container } = render(withApp(<RouterProvider router={router} />))
  return {
    container,
    address: () => router.state.location.pathname + router.state.location.search,
    goBack: () => act(() => router.navigate(-1)),
  }
}

const user = userEvent.setup({
  advanceTimers: (ms) => {
    vi.advanceTimersByTime(ms)
  },
})
const button = (name: string) => screen.getByRole('button', { name })
const askToDelete = async () => {
  await user.click(await screen.findByRole('button', { name: 'Supprimer mon compte' }))
  return within(screen.getByRole('dialog', { name: 'Supprimer ton compte ?' }))
}
const confirmDeletion = async (question: Awaited<ReturnType<typeof askToDelete>>) => {
  const confirm = question.getByRole('button', { name: 'Supprimer mon compte' })
  await waitFor(() => expect(confirm).not.toHaveAttribute('aria-busy'))
  await user.click(confirm)
}
const resendButtonAfterThePause = () => {
  act(() => {
    vi.advanceTimersByTime(30_000)
  })
  return screen.findByRole('button', { name: 'Renvoyer un code' }, { timeout: 3000 })
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  removeVibrator()
  localStorage.clear()
})

describe('the home', () => {
  it('invites the person who holds the link, and cleans the address', async () => {
    stubApi({ 'GET /me': visitor })
    const { address, container } = openAt('/?invitation=secret')
    expect(await screen.findByText(/Scanne tes bières/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Recevoir un code par email' })).toHaveAttribute(
      'href',
      '/app/sign-in',
    )
    await waitFor(() => expect(address()).toBe('/'))
    expect(screen.getByText(/L’abus d’alcool est dangereux/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the beta is private to anyone else, and lets a member in', async () => {
    stubApi({ 'GET /me': visitor })
    openAt('/')
    expect(await screen.findByRole('heading', { name: 'Bêta privée' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Recevoir un code par email' })).toBeInTheDocument()
  })

  it('takes an empty invitation for no invitation', async () => {
    stubApi({ 'GET /me': visitor })
    const { address } = openAt('/?invitation=')
    expect(await screen.findByRole('heading', { name: 'Bêta privée' })).toBeInTheDocument()
    expect(address()).toBe('/')
  })

  it('keeps the invitation of the phone when an empty one comes', async () => {
    localStorage.setItem('invitation', 'secret')
    stubApi({ 'GET /me': visitor })
    openAt('/?invitation=%20')
    expect(await screen.findByText(/Scanne tes bières/)).toBeInTheDocument()
    expect(localStorage.getItem('invitation')).toBe('secret')
  })

  it('forgets an empty invitation that the phone had kept', async () => {
    localStorage.setItem('invitation', '')
    stubApi({ 'GET /me': visitor })
    openAt('/')
    expect(await screen.findByRole('heading', { name: 'Bêta privée' })).toBeInTheDocument()
  })

  it.each(['/', '/app/sign-in'])('leads a member from %s to the collection', async (path) => {
    stubApi({ 'GET /me': profile })
    const { address } = openAt(path)
    await waitFor(() => expect(address()).toBe('/app/collection'))
  })

  it.each(['/?invitation=secret', '/app'])('leaves no trace of %s in the history', async (path) => {
    stubApi({ 'GET /me': path === '/app' ? profile : visitor })
    const { address, goBack } = openAt('/nowhere/else', path)
    await waitFor(() => expect(address()).not.toBe(path))
    await goBack()
    expect(address()).toBe('/nowhere/else')
  })

  it('welcomes the person who holds the link before the server answers, then stays there', async () => {
    const waking = heldAnswer()
    stubApi({ 'GET /me': () => waking.promise })
    const { address } = openAt('/?invitation=secret')
    const title = await screen.findByRole('heading', { name: "Décaps'" })
    waking.release(visitor())
    await act(() => vi.advanceTimersByTimeAsync(100))
    expect(address()).toBe('/')
    expect(title).toBeInTheDocument()
  })

  it('leads a member who opens the link again to the collection once the server answers', async () => {
    const waking = heldAnswer()
    stubApi({ 'GET /me': () => waking.promise })
    const { address } = openAt('/?invitation=secret')
    expect(await screen.findByText(/Scanne tes bières/)).toBeInTheDocument()
    waking.release(profile())
    await waitFor(() => expect(address()).toBe('/app/collection'))
  })

  it('offers the invited person to try again once the server is known to be down', async () => {
    const waking = heldAnswer()
    stubApi({ 'GET /me': () => waking.promise.then(serverDown) })
    openAt('/?invitation=secret')
    expect(await screen.findByText(/Scanne tes bières/)).toBeInTheDocument()
    waking.release(visitor())
    expect(
      await screen.findByRole('button', { name: 'Réessayer' }, { timeout: 9000 }),
    ).toBeInTheDocument()
  }, 12_000)

  it('waits for the server on the other pages of a visitor', async () => {
    localStorage.setItem('invitation', 'secret')
    stubApi({ 'GET /me': () => heldAnswer().promise })
    openAt('/app/sign-in')
    await act(() => vi.advanceTimersByTimeAsync(1000))
    expect(screen.getByRole('status', { name: 'Chargement' })).toBeInTheDocument()
  })

  it('does not take a member for a stranger when the server is down', async () => {
    stubApi({ 'GET /me': serverDown })
    openAt('/')
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.queryByText('Bêta privée')).not.toBeInTheDocument()
    expect(
      await screen.findByRole('button', { name: 'Réessayer' }, { timeout: 9000 }),
    ).toBeInTheDocument()
  }, 12_000)
})

describe('Google', () => {
  it.each([
    [
      'Messenger',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) [FBAN/MessengerForiOS;FBAV/500.0]',
    ],
    [
      'Instagram',
      'Mozilla/5.0 (Linux; Android 15; Pixel 7; wv) Chrome/140.0 Mobile Instagram 390.0',
    ],
  ])('stays away inside %s, where Google refuses to open', async (_, userAgent) => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent)
    stubApi({ 'GET /me': visitor })
    openAt('/')
    expect(await screen.findByRole('link', { name: 'Recevoir un code par email' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Continuer avec Google' })).not.toBeInTheDocument()
  })

  const KEY = 'google-screen-key'
  const HASHED = '2c70e12b7a0646f92279f427c7b38e7334d8e5389cff167a1dc30e73f826b683'

  it('leaves with a hash that this phone alone can explain, and never with the invitation', async () => {
    localStorage.setItem('invitation', 'a secret')
    stubVisitor({})
    openAt('/')
    const link = await screen.findByRole('link', { name: 'Continuer avec Google' })
    const address = new URL(link.getAttribute('href') ?? '', 'https://decaps.example')
    expect(address.pathname).toBe('/api/auth/google')
    expect([...address.searchParams.keys()]).toEqual(['screen'])
    expect(address.searchParams.get('screen')).toMatch(/^[\da-f]{64}$/)
    expect(localStorage.getItem(KEY)).toMatch(/^[\da-f]{64}$/)
  })

  it('sends the hash of the key it keeps, the same when the home opens twice', async () => {
    localStorage.setItem(KEY, 'key')
    stubVisitor({})
    openAt('/')
    const link = await screen.findByRole('link', { name: 'Continuer avec Google' })
    expect(link).toHaveAttribute('href', `/api/auth/google?screen=${HASHED}`)
    expect(localStorage.getItem(KEY)).toBe('key')
  })

  it('comes back to the collection of a member', async () => {
    localStorage.setItem(KEY, 'key')
    localStorage.setItem('invitation', 'secret')
    localStorage.setItem('welcome-tour', 'due')
    keepSignUp()
    const requests = stubApi({ 'GET /me': profile, 'POST /auth/google/sessions': opened(false) })
    const { address } = openAt('/app/sign-in/google?code=received')
    await waitFor(() => expect(address()).toBe('/app/collection'))
    expect(requests[0]).toEqual({
      route: 'POST /auth/google/sessions',
      body: { code: 'received', screenKey: 'key', invitation: 'secret' },
    })
    expect(Object.keys(localStorage)).toEqual(['invitation', 'passkey-offer'])
  })

  it('keeps nothing of the last member of the phone', async () => {
    keepShownNumber('beers', 47)
    keepCopy('collection', ['a beer'])
    localStorage.setItem('google-screen-key', SCREEN_KEY)
    stubApi({ 'GET /me': profile, 'POST /auth/google/sessions': opened(false) })
    const { address } = openAt('/app/sign-in/google?code=code')
    await waitFor(() => expect(address()).toBe('/app/collection'))
    expect(readShownNumber('beers')).toBeNull()
    expect(localStorage.getItem('collection-copy')).toBeNull()
  })

  it('comes back to a new profile, and gives up the code asked before', async () => {
    localStorage.setItem(KEY, 'key')
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: true, screenKey: SCREEN_KEY })
    stubVisitor({ 'POST /auth/google/sessions': opened(true) })
    const { address } = openAt('/app/sign-in/google?code=received')
    await waitFor(() => expect(address()).toBe('/app/new-profile'))
    expect(readPendingCode()).toBeNull()
  })

  const FAILURE = 'La connexion avec Google n’a pas marché. Réessaie, ou demande un code par email.'

  it.each([
    ['?problem=refused', refusal(400, 'expiredCode'), FAILURE],
    ['?problem=anything', refusal(400, 'expiredCode'), FAILURE],
    [
      '?problem=unmanagedAddress',
      refusal(400, 'expiredCode'),
      'On ne peut pas utiliser l’adresse de ce compte Google. Demande plutôt un code par email.',
    ],
    [
      '?code=of-a-stranger',
      refusal(403, 'notInvited'),
      'Pour t’inscrire, ouvre d’abord ton lien d’invitation.',
    ],
    ['?code=expired', refusal(400, 'expiredCode'), FAILURE],
    ['?code=lost', serverDown, FAILURE],
  ])(
    'explains a return with %s, and keeps the key for another try',
    async (query, answer, message) => {
      localStorage.setItem(KEY, 'key')
      stubVisitor({ 'POST /auth/google/sessions': answer })
      const { container } = openAt(`/app/sign-in/google${query}`)
      expect(await screen.findByRole('alert')).toHaveTextContent(message)
      expect(localStorage.getItem(KEY)).toBe('key')
      expect(await axe(container)).toHaveNoViolations()
    },
  )

  it('does not use a code that another phone asked for', async () => {
    const requestsTo = stubVisitor({ 'POST /auth/google/sessions': opened(false) })
    openAt('/app/sign-in/google?code=received-elsewhere')
    expect(await screen.findByRole('alert')).toHaveTextContent(FAILURE)
    expect(requestsTo('POST /auth/google/sessions')).toHaveLength(0)
  })
})

describe('the address', () => {
  it('sends a code with the invitation and waits for it', async () => {
    localStorage.setItem('invitation', 'secret')
    const requests = stubApi({ 'GET /me': visitor, 'POST /auth/codes': accepted })
    const { container } = openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), ` ${EMAIL}`)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(button('Recevoir le code'))
    expect(await screen.findByRole('heading', { name: 'Vérifie tes emails' })).toHaveFocus()
    expect(screen.getByText(/On a envoyé un code à prenom@exemple.fr/)).toBeInTheDocument()
    expect(screen.queryByText(NO_ACCOUNT)).not.toBeInTheDocument()
    expect(requests).toContainEqual({
      route: 'POST /auth/codes',
      body: {
        email: EMAIL,
        language: 'french',
        invitation: 'secret',
        screen: await hashScreenKey(readPendingCode()?.screenKey ?? ''),
      },
    })
  })

  it('sends someone new to Google when the invitation has no email left', async () => {
    localStorage.setItem('invitation', 'secret')
    stubVisitor({ 'POST /auth/codes': acceptedForMembers })
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    expect(
      await screen.findByText(
        /^Si un compte existe pour .* continue avec Google dans ton navigateur, ou réessaie/,
      ),
    ).toBeInTheDocument()
  })

  it('waits for the code when the former server says nothing more', async () => {
    localStorage.setItem('invitation', 'secret')
    stubVisitor({
      'POST /auth/codes': () =>
        new Response(null, { status: 202, headers: { 'Content-Length': '0' } }),
    })
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    expect(await screen.findByText(/On a envoyé un code à prenom@exemple.fr/)).toBeInTheDocument()
  })

  it('tells a phone without an invitation that a first account needs one', async () => {
    stubVisitor({ 'POST /auth/codes': accepted })
    const { container } = openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    expect(screen.getByText(NO_ACCOUNT)).toBeInTheDocument()
    await user.click(button('Recevoir le code'))
    expect(
      await screen.findByText(/^Si un compte existe pour prenom@exemple.fr/),
    ).toBeInTheDocument()
    expect(screen.getByText(NO_ACCOUNT)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    ['a wrong address', refusal(400, 'invalidEmail'), 'Vérifie ton adresse email.'],
    [
      'a refused email',
      refusal(503, 'emailNotSent'),
      'L’email a raté son train. Réessaie dans un instant.',
    ],
    [
      'a server out of reach',
      serverDown,
      'Le serveur nous ignore. Vérifie ta connexion, puis réessaie.',
    ],
  ])('explains %s', async (_, answer, message) => {
    stubVisitor({ 'POST /auth/codes': answer })
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(message))
  })

  it('asks again with the invitation that arrived after a first code', async () => {
    const requestsTo = stubVisitor({ 'POST /auth/codes': accepted })
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    expect(await screen.findByText(/^Si un compte existe/)).toBeInTheDocument()
    cleanup()
    localStorage.setItem('invitation', 'secret')
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    expect(await screen.findByText(/^On a envoyé un code/)).toBeInTheDocument()
    const bodies = requestsTo('POST /auth/codes').map(({ body }) => body)
    expect(bodies).toMatchObject([{ invitation: null }, { invitation: 'secret' }])
  })

  it('takes the code whose answer was lost on the way', async () => {
    let isLost = true
    const requestsTo = stubVisitor({
      'POST /auth/codes': () => {
        if (!isLost) return refusal(429, 'tooManyCodes')()
        isLost = false
        throw new TypeError('Failed to fetch')
      },
    })
    const { address } = openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    await screen.findByRole('alert')
    await user.click(button('Recevoir le code'))
    await waitFor(() => expect(address()).toBe('/app/sign-in/code'))
    const hashedKey = await hashScreenKey(readPendingCode()?.screenKey ?? '')
    expect(requestsTo('POST /auth/codes')).toEqual([
      expect.objectContaining({ body: expect.objectContaining({ screen: hashedKey }) }),
      expect.objectContaining({ body: expect.objectContaining({ screen: hashedKey }) }),
    ])
  })

  it.each([
    ['for the invitation opened since', () => localStorage.setItem('invitation', 'secret')],
    ['a minute later', () => vi.setSystemTime(Date.now() + 61_000)],
  ])('does not count on a code whose answer was lost %s', async (_, change) => {
    let isLost = true
    stubVisitor({
      'POST /auth/codes': () => {
        if (!isLost) return refusal(429, 'tooManyCodes')()
        isLost = false
        throw new TypeError('Failed to fetch')
      },
    })
    const { address } = openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    await screen.findByRole('alert')
    change()
    await user.click(button('Recevoir le code'))
    expect(await screen.findByText(/^Laisse une chance au code précédent/)).toBeVisible()
    expect(address()).toBe('/app/sign-in')
  })

  it('goes back home', async () => {
    stubApi({ 'GET /me': visitor })
    const { address } = openAt('/app/sign-in')
    await user.click(await screen.findByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/'))
  })
})

describe('the code', () => {
  it('opens the collection of a member at the sixth digit', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    keepSignUp()
    let isSignedIn = false
    const requestsTo = stubVisitor({
      'GET /me': () => (isSignedIn ? profile() : visitor()),
      'POST /auth/sessions': () => {
        isSignedIn = true
        return Response.json({ profileNeeded: false })
      },
    })
    const { address, container } = openAt('/app/sign-in/code')
    const field = await screen.findByLabelText('Code à 6 chiffres')
    expect(await axe(container)).toHaveNoViolations()
    await user.type(field, '123 456')
    await waitFor(() => expect(address()).toBe('/app/collection'))
    expect(requestsTo('POST /auth/sessions')).toEqual([
      {
        route: 'POST /auth/sessions',
        body: { email: EMAIL, code: '123456', screenKey: SCREEN_KEY },
      },
    ])
    expect(Object.keys(localStorage)).toEqual(['passkey-offer'])
  })

  it('leads someone new to their profile', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    stubVisitor({ 'POST /auth/sessions': () => Response.json({ profileNeeded: true }) })
    const { address } = openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    await waitFor(() => expect(address()).toBe('/app/new-profile'))
  })

  it('waits for the last code rather than for an older profile', async () => {
    keepSignUp()
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: true, screenKey: SCREEN_KEY })
    stubVisitor({})
    const { address } = openAt('/app')
    await waitFor(() => expect(address()).toBe('/app/sign-in/code'))
  })

  it('takes someone new back to their profile when they return', async () => {
    keepSignUp()
    stubVisitor({})
    const { address } = openAt('/app')
    await waitFor(() => expect(address()).toBe('/app/new-profile'))
  })

  it('lets the person correct a wrong code', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    const requestsTo = stubVisitor({ 'POST /auth/sessions': refusal(400, 'wrongCode') })
    openAt('/app/sign-in/code')
    const field = await screen.findByLabelText('Code à 6 chiffres')
    await user.type(field, '123456')
    await waitFor(() => expect(field).toHaveAccessibleDescription('Raté, ce n’est pas le bon code'))
    expect(screen.getByRole('alert')).toHaveTextContent('Raté, ce n’est pas le bon code')
    await user.click(button('Me connecter'))
    expect(requestsTo('POST /auth/sessions')).toHaveLength(2)
  })

  it('sends another code after half a minute', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    const requestsTo = stubVisitor({ 'POST /auth/codes': accepted })
    openAt('/app/sign-in/code')
    expect(await screen.findByRole('button', { name: /^Renvoyer dans \d+ s$/ })).toBeDisabled()
    await user.click(await resendButtonAfterThePause())
    expect(await screen.findByRole('button', { name: /^Renvoyer dans \d+ s$/ })).toBeDisabled()
    expect(requestsTo('POST /auth/codes')).toEqual([
      expect.objectContaining({
        body: expect.objectContaining({ screen: await hashScreenKey(SCREEN_KEY) }),
      }),
    ])
    expect(readPendingCode()?.screenKey).toBe(SCREEN_KEY)
    expect(screen.getByLabelText('Code à 6 chiffres')).toHaveFocus()
    expect(screen.getByLabelText('Code à 6 chiffres')).toHaveAccessibleDescription(
      'Nouveau code envoyé',
    )
  })

  it('does not send another code while one is being checked', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    stubVisitor({ 'POST /auth/sessions': aMinuteLater })
    openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    expect(await resendButtonAfterThePause()).toBeDisabled()
  })

  it('says why another code did not leave', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    stubVisitor({ 'POST /auth/codes': refusal(429, 'tooManyCodes') })
    openAt('/app/sign-in/code')
    await screen.findByLabelText('Code à 6 chiffres')
    await user.click(await resendButtonAfterThePause())
    expect(
      await screen.findByText(
        'Laisse une chance au code précédent. Attends un peu avant d’en demander un autre.',
      ),
    ).toBeVisible()
  })

  it('replaces an expired code', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    stubVisitor({
      'POST /auth/sessions': refusal(400, 'expiredCode'),
      'POST /auth/codes': accepted,
    })
    openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Ce code est périmé' })).toBeInTheDocument()
    await user.click(button('Recevoir un nouveau code'))
    expect(await screen.findByLabelText('Code à 6 chiffres')).toHaveValue('')
  })

  it('leaves an expired code for the home', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    stubVisitor({ 'POST /auth/sessions': refusal(400, 'expiredCode') })
    const { address } = openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    await user.click(await screen.findByRole('button', { name: 'Retour à l’accueil' }))
    await waitFor(() => expect(address()).toBe('/'))
  })

  it('asks for an address when there is no code to wait for', async () => {
    stubVisitor({})
    const { address } = openAt('/app/sign-in/code')
    await waitFor(() => expect(address()).toBe('/app/sign-in'))
  })

  it.each(['Changer d’adresse', 'Retour'])('still takes the code after "%s"', async (name) => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    const requestsTo = stubVisitor({ 'POST /auth/codes': accepted })
    const { address } = openAt('/app/sign-in/code')
    await user.click(await screen.findByRole('button', { name }))
    await user.type(await screen.findByLabelText('Email'), 'Prenom@exemple.fr')
    await user.click(button('Recevoir le code'))
    expect(await screen.findByLabelText('Code à 6 chiffres')).toBeVisible()
    expect(address()).toBe('/app/sign-in/code')
    expect(requestsTo('POST /auth/codes')).toEqual([])
  })

  it('sends a code to another address', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: SCREEN_KEY })
    const requestsTo = stubVisitor({ 'POST /auth/codes': accepted })
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), 'autre@exemple.fr')
    await user.click(button('Recevoir le code'))
    expect(await screen.findByLabelText('Code à 6 chiffres')).toBeVisible()
    expect(requestsTo('POST /auth/codes')).toHaveLength(1)
  })
})

describe('the new profile', () => {
  it('starts without the box ticked, then opens the collection', async () => {
    const requestsTo = stubVisitor({ 'POST /me': profile })
    keepSignUp()
    const { address, container } = openAt('/app/new-profile')
    const adult = await screen.findByRole('checkbox', { name: 'J’ai 18 ans ou plus' })
    expect(adult).not.toBeChecked()
    expect(screen.getByRole('radio', { name: 'Noire' })).toBeChecked()
    await user.type(screen.getByLabelText('Pseudo'), 'Adrien')
    await user.click(screen.getByRole('radio', { name: 'Verte' }))
    await user.click(adult)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(button('Créer mon profil'))
    await waitFor(() => expect(address()).toBe('/app/collection'))
    expect(requestsTo('POST /me')).toEqual([
      {
        route: 'POST /me',
        body: { username: 'Adrien', badgeColor: 'green', language: 'french', adultConfirmed: true },
      },
    ])
  })

  it('shows a username problem on its field', async () => {
    stubVisitor({ 'POST /me': refusal(409, 'usernameTaken') })
    keepSignUp()
    openAt('/app/new-profile')
    await user.type(await screen.findByLabelText('Pseudo'), 'Adrien')
    await user.click(button('Créer mon profil'))
    await waitFor(() =>
      expect(screen.getByLabelText('Pseudo')).toHaveAccessibleDescription(
        'Trop tard, ce pseudo est déjà pris',
      ),
    )
  })

  it('refuses a minor', async () => {
    stubVisitor({ 'POST /me': refusal(400, 'adultsOnly') })
    keepSignUp()
    openAt('/app/new-profile')
    await user.click(await screen.findByRole('button', { name: 'Créer mon profil' }))
    const refused = await screen.findByText('Décaps’ est réservé aux 18 ans et plus.')
    await user.click(screen.getByRole('checkbox', { name: 'J’ai 18 ans ou plus' }))
    expect(refused).not.toBeInTheDocument()
  })

  it('waits for the answer even when the box changes meanwhile', async () => {
    const requestsTo = stubVisitor({ 'POST /me': () => new Promise(() => undefined) })
    keepSignUp()
    openAt('/app/new-profile')
    const create = await screen.findByRole('button', { name: 'Créer mon profil' })
    await user.click(create)
    await user.click(screen.getByRole('checkbox', { name: 'J’ai 18 ans ou plus' }))
    await user.click(create)
    expect(requestsTo('POST /me')).toHaveLength(1)
  })

  it('asks for another code when the time to finish has passed', async () => {
    stubVisitor({ 'POST /me': refusal(401, 'signUpExpired') })
    keepSignUp()
    const { address } = openAt('/app/new-profile')
    await user.click(await screen.findByRole('button', { name: 'Créer mon profil' }))
    expect(await screen.findByText('Reconnecte-toi pour créer ton profil.')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Recevoir un nouveau code' }))
    expect(address()).toBe('/app/sign-in')
  })

  it('needs a code first', async () => {
    stubVisitor({})
    const { address } = openAt('/app/new-profile')
    await waitFor(() => expect(address()).toBe('/app/sign-in'))
  })

  it('goes back home', async () => {
    stubVisitor({})
    keepSignUp()
    const { address } = openAt('/app/new-profile')
    await user.click(await screen.findByRole('button', { name: 'Retour' }))
    await waitFor(() => expect(address()).toBe('/'))
  })
})

describe('the profile and the settings', () => {
  it('shows who is signed in, then signs out', async () => {
    let isSignedIn = true
    stubApi({
      'GET /me': () => (isSignedIn ? profile() : visitor()),
      'DELETE /auth/sessions': () => {
        isSignedIn = false
        return new Response(null, { status: 204 })
      },
    })
    const { address, container } = openAt('/app/profile')
    expect(await screen.findByRole('heading', { name: 'Adrien' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(button('Réglages'))
    expect(
      await screen.findByRole('link', { name: /^Modifier mon profil.*Adrien/ }),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(button('Se déconnecter'))
    await waitFor(() => expect(address()).toBe('/'))
  })

  it('stays signed in when the server does not answer, and goes back to the profile', async () => {
    stubApi({ 'GET /me': profile, 'DELETE /auth/sessions': refusal(500, 'unexpected') })
    const { address } = openAt('/app/settings')
    await user.click(await screen.findByRole('button', { name: 'Se déconnecter' }))
    expect(
      await screen.findByText('Ça n’a pas marché, et c’est nous les boulets. Réessaie plus tard.'),
    ).toBeInTheDocument()
    await user.click(button('Retour'))
    expect(address()).toBe('/app/profile')
  })

  it('speaks the language the member chooses, and keeps it', async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR'])
    const requests = stubApi({
      'GET /me': profile,
      'PATCH /me': () => Response.json({ ...SAMPLE_PROFILE, language: 'english' }),
    })
    const { container } = openAt('/app/settings')
    await user.click(await screen.findByRole('button', { name: /^Langue/ }))
    expect(screen.getByRole('radio', { name: /^Celle du téléphone/ })).toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('radio', { name: 'English' }))
    expect(await screen.findByRole('dialog', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'English' })).toBeChecked()
    expect(screen.getByText('French right now')).toBeInTheDocument()
    expect(document.documentElement).toHaveAttribute('lang', 'en')
    expect(readLanguageChoice()).toBe('en')
    await waitFor(() =>
      expect(requests.at(-1)).toEqual({ route: 'PATCH /me', body: { language: 'english' } }),
    )
    await user.click(screen.getByRole('radio', { name: /^Same as phone/ }))
    expect(await screen.findByRole('dialog', { name: 'Langue' })).toBeInTheDocument()
    expect(readLanguageChoice()).toBe('phone')
  })

  it('shows the theme the member chooses, until they go back to the one of the phone', async () => {
    stubApi({ 'GET /me': profile })
    const { container } = openAt('/app/settings')
    await user.click(await screen.findByRole('button', { name: /^Thème\s*Celui/ }))
    expect(screen.getByRole('dialog', { name: 'Thème' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Celui du téléphone' })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Sombre' }))
    expect(screen.getByRole('radio', { name: 'Sombre' })).toBeChecked()
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('radio', { name: 'Celui du téléphone' }))
    expect(document.documentElement).not.toHaveAttribute('data-theme')
    await user.click(button('Fermer'))
    expect(screen.getByRole('button', { name: /^Thème\s*Celui/ })).toBeInTheDocument()
  })

  it('cuts the sounds and the vibrations, one without the other', async () => {
    stubVibrator()
    stubApi({ 'GET /me': profile })
    const { container } = openAt('/app/settings')
    const sounds = await screen.findByRole('switch', { name: 'Sons' })
    const vibrations = screen.getByRole('switch', { name: 'Vibrations' })
    expect(sounds.closest('label')).toHaveTextContent(/^Sons$/)
    expect(vibrations.closest('label')).toHaveTextContent(/^Vibrations$/)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(sounds)
    expect(sounds).not.toBeChecked()
    expect(vibrations).toBeChecked()
    expect(localStorage.getItem('sounds')).toBe('off')
    await user.click(sounds)
    expect(sounds).toBeChecked()
    await user.click(vibrations)
    expect(vibrations).not.toBeChecked()
    expect(localStorage.getItem('vibrations')).toBe('off')
    await user.click(vibrations)
  })

  it('does not offer vibrations to a phone that cannot make them', async () => {
    stubApi({ 'GET /me': profile })
    openAt('/app/settings')
    expect(await screen.findByRole('switch', { name: 'Sons' })).toBeInTheDocument()
    expect(screen.queryByRole('switch', { name: 'Vibrations' })).not.toBeInTheDocument()
  })

  it('says when the language of the account is not saved', async () => {
    stubApi({ 'GET /me': profile, 'PATCH /me': refusal(500, 'unexpected') })
    openAt('/app/settings')
    await user.click(await screen.findByRole('button', { name: /^Langue/ }))
    await user.click(screen.getByRole('radio', { name: 'English' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('That didn’t work')
  })

  it('asks before deleting the account, and lets the person keep it', async () => {
    const requests = stubApi({ 'GET /me': profile })
    const { container } = openAt('/app/settings')
    const question = await askToDelete()
    expect(question.getByText(/^Le compte Adrien, .* C’est définitif/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(question.getByRole('button', { name: 'Garder mon compte' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(requests.map((request) => request.route)).not.toContain('DELETE /me')
  })

  it('deletes the account and goes home', async () => {
    let isDeleted = false
    keepKnownPasskey('credential')
    stubApi({
      'GET /me': () => (isDeleted ? visitor() : profile()),
      'DELETE /me': () => {
        isDeleted = true
        return new Response(null, { status: 204 })
      },
    })
    const { address } = openAt('/app/settings')
    const question = await askToDelete()
    await confirmDeletion(question)
    await waitFor(() => expect(address()).toBe('/'))
    expect(isDeleted).toBe(true)
    expect(knownPasskey()).toBeNull()
  })

  it('names the account that another tab may have opened since', async () => {
    let username = 'Adrien'
    stubApi({ 'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username }) })
    openAt('/app/settings')
    await screen.findByRole('link', { name: /^Modifier mon profil.*Adrien/ })
    username = 'Zoe'
    const question = await askToDelete()
    expect(await question.findByText(/^Le compte Zoe/)).toBeInTheDocument()
  })

  it('no longer offers to keep an account that is going away', async () => {
    stubApi({ 'GET /me': profile, 'DELETE /me': aMinuteLater })
    openAt('/app/settings')
    const question = await askToDelete()
    await confirmDeletion(question)
    expect(question.getByRole('button', { name: 'Garder mon compte' })).toBeDisabled()
    await user.click(question.getByRole('button', { name: 'Fermer' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('says why the account is still there', async () => {
    stubApi({ 'GET /me': profile, 'DELETE /me': serverDown })
    const { address } = openAt('/app/settings')
    const question = await askToDelete()
    await confirmDeletion(question)
    expect(await question.findByRole('alert')).toHaveTextContent('Le serveur nous ignore.')
    expect(address()).toBe('/app/settings')
  })
})

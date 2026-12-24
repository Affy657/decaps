import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepPendingCode } from '@/features/account/pendingCode'
import { keepSignUp } from '@/features/account/signUp'
import { readLanguageChoice } from '@/shared/i18n/languages'
import { refusal, SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const NO_ACCOUNT = /^Pas encore de compte/
const EMAIL = 'prenom@exemple.fr'
const NOW = new Date('2026-12-24T20:00:00Z')

const accepted = () => new Response(null, { status: 202 })
const profile = () => Response.json(SAMPLE_PROFILE)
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
    expect(address()).toBe('/')
    expect(screen.getByText(/L’abus d’alcool est dangereux/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the beta is private to anyone else, and lets a member in', async () => {
    stubApi({ 'GET /me': visitor })
    openAt('/')
    expect(await screen.findByRole('heading', { name: 'Bêta privée' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'J’ai déjà un compte' })).toBeInTheDocument()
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
    const { address, goBack } = openAt('/nowhere', path)
    await waitFor(() => expect(address()).not.toBe(path))
    await goBack()
    expect(address()).toBe('/nowhere')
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
      body: { email: EMAIL, language: 'french', invitation: 'secret' },
    })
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
      'L’email n’est pas parti. Réessaie dans un instant.',
    ],
    [
      'a server out of reach',
      serverDown,
      'Le serveur ne répond pas. Vérifie ta connexion, puis réessaie.',
    ],
  ])('explains %s', async (_, answer, message) => {
    stubVisitor({ 'POST /auth/codes': answer })
    openAt('/app/sign-in')
    await user.type(await screen.findByLabelText('Email'), EMAIL)
    await user.click(button('Recevoir le code'))
    await waitFor(() => expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(message))
  })

  it('goes back home', async () => {
    stubApi({ 'GET /me': visitor })
    const { address } = openAt('/app/sign-in')
    await user.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(address()).toBe('/')
  })
})

describe('the code', () => {
  it('opens the collection of a member at the sixth digit', async () => {
    keepPendingCode(EMAIL)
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
      { route: 'POST /auth/sessions', body: { email: EMAIL, code: '123456' } },
    ])
    expect(localStorage.getItem('pending-code')).toBeNull()
  })

  it('leads someone new to their profile', async () => {
    keepPendingCode(EMAIL)
    stubVisitor({ 'POST /auth/sessions': () => Response.json({ profileNeeded: true }) })
    const { address } = openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    await waitFor(() => expect(address()).toBe('/app/new-profile'))
  })

  it('takes someone new back to their profile when they return', async () => {
    keepSignUp()
    stubVisitor({})
    const { address } = openAt('/app')
    await waitFor(() => expect(address()).toBe('/app/new-profile'))
  })

  it('lets the person correct a wrong code', async () => {
    keepPendingCode(EMAIL)
    const requestsTo = stubVisitor({ 'POST /auth/sessions': refusal(400, 'wrongCode') })
    openAt('/app/sign-in/code')
    const field = await screen.findByLabelText('Code à 6 chiffres')
    await user.type(field, '123456')
    await waitFor(() => expect(field).toHaveAccessibleDescription('Ce n’est pas le bon code'))
    expect(screen.getByRole('alert')).toHaveTextContent('Ce n’est pas le bon code')
    await user.click(button('Me connecter'))
    expect(requestsTo('POST /auth/sessions')).toHaveLength(2)
  })

  it('sends another code after half a minute', async () => {
    keepPendingCode(EMAIL)
    const requestsTo = stubVisitor({ 'POST /auth/codes': accepted })
    openAt('/app/sign-in/code')
    expect(await screen.findByRole('button', { name: /^Renvoyer dans \d+ s$/ })).toBeDisabled()
    await user.click(await resendButtonAfterThePause())
    expect(await screen.findByRole('button', { name: /^Renvoyer dans \d+ s$/ })).toBeDisabled()
    expect(requestsTo('POST /auth/codes')).toHaveLength(1)
    expect(screen.getByLabelText('Code à 6 chiffres')).toHaveFocus()
    expect(screen.getByLabelText('Code à 6 chiffres')).toHaveAccessibleDescription(
      'Nouveau code envoyé',
    )
  })

  it('does not send another code while one is being checked', async () => {
    keepPendingCode(EMAIL)
    stubVisitor({ 'POST /auth/sessions': aMinuteLater })
    openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    expect(await resendButtonAfterThePause()).toBeDisabled()
  })

  it('says why another code did not leave', async () => {
    keepPendingCode(EMAIL)
    stubVisitor({ 'POST /auth/codes': refusal(429, 'tooManyCodes') })
    openAt('/app/sign-in/code')
    await screen.findByLabelText('Code à 6 chiffres')
    await user.click(await resendButtonAfterThePause())
    expect(await screen.findByText('Attends un peu avant de demander un autre code.')).toBeVisible()
  })

  it('replaces an expired code', async () => {
    keepPendingCode(EMAIL)
    stubVisitor({
      'POST /auth/sessions': refusal(400, 'expiredCode'),
      'POST /auth/codes': accepted,
    })
    openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Ce code a expiré' })).toBeInTheDocument()
    await user.click(button('Recevoir un nouveau code'))
    expect(await screen.findByLabelText('Code à 6 chiffres')).toHaveValue('')
  })

  it('leaves an expired code for the home', async () => {
    keepPendingCode(EMAIL)
    stubVisitor({ 'POST /auth/sessions': refusal(400, 'expiredCode') })
    const { address } = openAt('/app/sign-in/code')
    await user.type(await screen.findByLabelText('Code à 6 chiffres'), '123456')
    await user.click(await screen.findByRole('button', { name: 'Retour à l’accueil' }))
    expect(address()).toBe('/')
  })

  it('changes the address, and asks for one when there is no code to wait for', async () => {
    keepPendingCode(EMAIL)
    stubVisitor({})
    const { address } = openAt('/app/sign-in/code')
    await user.click(await screen.findByRole('button', { name: 'Changer d’adresse' }))
    expect(address()).toBe('/app/sign-in')
    const again = openAt('/app/sign-in/code')
    await waitFor(() => expect(again.address()).toBe('/app/sign-in'))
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
        'Ce pseudo est déjà pris',
      ),
    )
  })

  it('refuses a minor', async () => {
    stubVisitor({ 'POST /me': refusal(400, 'adultsOnly') })
    keepSignUp()
    openAt('/app/new-profile')
    await user.click(await screen.findByRole('button', { name: 'Créer mon profil' }))
    expect(await screen.findByText('Décaps’ est réservé aux 18 ans et plus.')).toBeInTheDocument()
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
    expect(address()).toBe('/')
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
    expect(screen.getByText('Membre depuis déc. 2026')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(button('Réglages'))
    expect(await screen.findByText('Tu utilises le compte Adrien')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await user.click(button('Se déconnecter'))
    await waitFor(() => expect(address()).toBe('/'))
  })

  it('stays signed in when the server does not answer, and goes back to the profile', async () => {
    stubApi({ 'GET /me': profile, 'DELETE /auth/sessions': refusal(500, 'unexpected') })
    const { address } = openAt('/app/settings')
    await user.click(await screen.findByRole('button', { name: 'Se déconnecter' }))
    expect(
      await screen.findByText('Un problème est survenu de notre côté. Réessaie plus tard.'),
    ).toBeInTheDocument()
    await user.click(button('Retour'))
    expect(address()).toBe('/app/profile')
  })

  it('speaks the language the member chooses, and keeps it', async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['fr-FR'])
    stubApi({ 'GET /me': profile })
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
    await user.click(screen.getByRole('radio', { name: /^Same as phone/ }))
    expect(await screen.findByRole('dialog', { name: 'Langue' })).toBeInTheDocument()
    expect(localStorage).toHaveLength(0)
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
  })

  it('names the account that another tab may have opened since', async () => {
    let username = 'Adrien'
    stubApi({ 'GET /me': () => Response.json({ ...SAMPLE_PROFILE, username }) })
    openAt('/app/settings')
    await screen.findByText('Tu utilises le compte Adrien')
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
    expect(await question.findByRole('alert')).toHaveTextContent('Le serveur ne répond pas.')
    expect(address()).toBe('/app/settings')
  })
})

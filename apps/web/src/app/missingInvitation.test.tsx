import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { keepKnownPasskey } from '@/features/account/knownPasskey'
import { keepPendingCode } from '@/features/account/pendingCode'
import { refusal, stubApi, visitor } from '@/shared/test/answers'
import { stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { withApp } from '@/shared/test/withApp'
import { routes } from './routes'

const EMAIL = 'prenom@exemple.fr'
const LUCAS = { username: 'Lucas', badgeColor: 'green', beerCount: 41, formatCount: 52 }
const MISSING = 'Il te manque l’invitation'
const INVITED = 'J’ai une invitation'
const MEMBER = 'J’ai déjà un compte'
const GOOGLE = 'Continuer avec Google'
const WRONG = 'Ce n’est pas un lien d’invitation. Copie-le en entier, puis réessaie.'

function openAt(path: string) {
  stubApi({
    'GET /me': visitor,
    'GET /profiles/Lucas': () => Response.json(LUCAS),
    'POST /auth/google/sessions': refusal(403, 'notInvited'),
  })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container } = render(withApp(<RouterProvider router={router} />))
  return { container, address: () => router.state.location.pathname + router.state.location.search }
}

const link = (name: string) => screen.findByRole('link', { name })
const title = (name: string) => screen.findByRole('heading', { name })
const noWayToSignIn = () => {
  expect(screen.queryByRole('link', { name: GOOGLE })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: /code par email/ })).not.toBeInTheDocument()
}

async function paste(text: string) {
  await userEvent.click(await screen.findByLabelText('Lien d’invitation'))
  await userEvent.paste(text)
  await userEvent.click(screen.getByRole('button', { name: 'Continuer' }))
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('a visitor without an invitation', () => {
  it.each(['/', '/Lucas'])('first says at %s whether they have one or an account', async (path) => {
    const { container } = openAt(path)
    expect(await link(INVITED)).toBeInTheDocument()
    expect(await link(MEMBER)).toBeInTheDocument()
    noWayToSignIn()
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each(['/', '/Lucas'])('signs in from %s with the account they have', async (path) => {
    const { address } = openAt(path)
    await userEvent.click(await link(MEMBER))
    expect(await link(GOOGLE)).toBeInTheDocument()
    expect(await link('Recevoir un code par email')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: INVITED })).not.toBeInTheDocument()
    expect(address()).toBe(`${path}?account=yes`)
    expect(document.body).not.toHaveFocus()
  })

  it('comes back from the email to the ways to sign in', async () => {
    openAt('/app/sign-in')
    await userEvent.click(await screen.findByRole('button', { name: 'Retour' }))
    expect(await link(GOOGLE)).toBeInTheDocument()
  })

  it('is not asked on a phone that knows a passkey', async () => {
    stubPasskeyPhone()
    keepKnownPasskey('_---')
    openAt('/')
    expect(await screen.findByRole('button', { name: 'Utiliser ma passkey' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: INVITED })).not.toBeInTheDocument()
  })

  it('tries again after a failure of Google without a question', async () => {
    openAt('/?problem=refused')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(await link(GOOGLE)).toBeInTheDocument()
  })
})

describe('the page of the missing invitation', () => {
  it('opens from the home and explains the beta', async () => {
    const { container } = openAt('/')
    await userEvent.click(await link(INVITED))
    expect(await title(MISSING)).toHaveFocus()
    expect(screen.getByText(/^Pendant la bêta, il faut un lien/)).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('opens when Google knows no account, and forgets the invitation that did not work', async () => {
    localStorage.setItem('google-screen-key', 'key')
    localStorage.setItem('invitation', 'outdated')
    openAt('/app/sign-in/google?code=of-a-stranger')
    expect(await title(MISSING)).toBeInTheDocument()
    expect(screen.getByText(/^Tu n’as pas encore de compte/)).toBeInTheDocument()
    expect(localStorage.getItem('invitation')).toBeNull()
    expect(localStorage.getItem('google-screen-key')).toBe('key')
  })

  it('opens from the page of the code', async () => {
    keepPendingCode({ email: EMAIL, membersOnly: false, isInvited: false, screenKey: 'key' })
    openAt('/app/sign-in/code')
    await userEvent.click(await link('Je n’ai pas de compte'))
    expect(await title(MISSING)).toBeInTheDocument()
  })

  it('takes the link of a friend, even in the middle of a message', async () => {
    const { address } = openAt('/app/sign-in/invitation')
    await paste(`Viens ! ${location.origin}/Lucas?invitation=secret à ce soir`)
    expect(await title('Lucas t’invite')).toBeInTheDocument()
    expect(await link(GOOGLE)).toBeInTheDocument()
    expect(address()).toBe('/Lucas')
    expect(localStorage.getItem('invitation')).toBe('secret')
  })

  it('refuses another link, until the person changes it', async () => {
    const { container } = openAt('/app/sign-in/invitation')
    await paste(`${location.origin}/Lucas`)
    expect(await screen.findByText(WRONG)).toHaveRole('alert')
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.type(screen.getByLabelText('Lien d’invitation'), '?')
    expect(screen.queryByText(WRONG)).not.toBeInTheDocument()
    expect(localStorage.getItem('invitation')).toBeNull()
  })

  it('lets a member sign in, and goes back home', async () => {
    const { address } = openAt('/app/sign-in/invitation')
    await userEvent.click(await link(MEMBER))
    await waitFor(() => expect(address()).toBe('/?account=yes'))
    expect(await link(GOOGLE)).toBeInTheDocument()
  })
})

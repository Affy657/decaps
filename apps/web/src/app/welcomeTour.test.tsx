import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { expectPasskeyOffer } from '@/features/account/passkeyOffer'
import { keepSignUp } from '@/features/account/signUp'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { SAMPLE_PROFILE, stubApi, visitor } from '@/shared/test/answers'
import { forgetPasskeyPhone, stubPasskeyPhone } from '@/shared/test/passkeyPhone'
import { withApp } from '@/shared/test/withApp'
import { expectWelcomeTour } from '@/shared/welcomeTour'
import { routes } from './routes'

const FIRST_PAGE = 'Scanne tes bières'
const PASSKEY_OFFER = 'La prochaine fois, sans code ?'

const profile = () => Response.json(SAMPLE_PROFILE)
const strikes = () => Response.json([])

function openAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(withApp(<RouterProvider router={router} />))
  return () => router.state.location.pathname
}

const firstPage = () => screen.findByRole('heading', { name: FIRST_PAGE })
const press = async (name: string) => userEvent.click(await screen.findByRole('button', { name }))

beforeEach(() => keepLanguageChoice('fr'))
afterEach(() => {
  forgetPasskeyPhone()
  localStorage.clear()
})

describe('the first opening of the app', () => {
  it('starts with the tour, then opens the page that waited and offers a passkey', async () => {
    stubPasskeyPhone()
    keepSignUp()
    localStorage.setItem('inviter', 'Lucas')
    stubApi({ 'GET /me': visitor, 'POST /me': profile, 'GET /me/strikes': strikes })
    const address = openAt('/app/new-profile')
    await userEvent.type(await screen.findByLabelText('Pseudo'), 'Adrien')
    await userEvent.click(screen.getByRole('checkbox', { name: 'J’ai 18 ans ou plus' }))
    await press('Créer mon profil')

    expect(await firstPage()).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await press('Passer')
    expect(address()).toBe('/app/members/Lucas')
    expect(await screen.findByRole('dialog', { name: PASSKEY_OFFER })).toBeVisible()
    expect(screen.queryByRole('heading', { name: FIRST_PAGE })).not.toBeInTheDocument()
  })

  it('shows the tour again when it was not finished', async () => {
    expectWelcomeTour()
    stubApi({ 'GET /me': profile, 'GET /me/strikes': strikes })
    openAt('/app/collection')
    expect(await firstPage()).toBeVisible()
  })

  it('puts the reader on the title of the app when it is over', async () => {
    expectWelcomeTour()
    stubApi({ 'GET /me': profile, 'GET /me/strikes': strikes })
    openAt('/app/friends/search')
    await firstPage()
    await press('Passer')
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
    expect(screen.queryByRole('heading', { name: FIRST_PAGE })).not.toBeInTheDocument()
  })

  it('leaves a member who already had an account alone', async () => {
    stubPasskeyPhone()
    expectPasskeyOffer()
    stubApi({ 'GET /me': profile, 'GET /me/strikes': strikes })
    openAt('/app/collection')
    expect(await screen.findByRole('dialog', { name: PASSKEY_OFFER })).toBeVisible()
    expect(screen.queryByRole('heading', { name: FIRST_PAGE })).not.toBeInTheDocument()
  })
})

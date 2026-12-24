import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { ClaimToCheck } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { claimWith, entryWith, reviewsWith, wholeEntryWith } from './testReviews'

const noContent = () => new Response(null, { status: 204 })

const ANSWERS = {
  'GET /admin/beers': () =>
    Response.json([
      entryWith(),
      entryWith({ id: 'canular-cerise', name: 'Canular Cerise', color: 'red' }),
    ]),
  'GET /admin/beers/canular-cerise': () =>
    Response.json(
      wholeEntryWith({
        codes: [
          { gtin: '02000000000169', isPack: false, format: 'bottle33', volumeCentiliters: 33 },
          { gtin: '02000000000909', isPack: false, format: 'can50', volumeCentiliters: 50 },
        ],
      }),
    ),
  'PUT /admin/codes/02000000000909': noContent,
  'PUT /admin/claims/claim-1/approval': noContent,
  'PUT /admin/claims/claim-1/rejection': noContent,
}

const TYPED = claimWith({ right: null, name: 'Factice Ambrée' })
const APPROVAL = { route: 'PUT /admin/claims/claim-1/approval', body: null }

function review(claim: ClaimToCheck = claimWith(), answers = {}) {
  const requests = stubApi({
    ...ANSWERS,
    'GET /admin/reviews': () => Response.json(reviewsWith({ claims: [claim] })),
    ...answers,
  })
  const page = openAdmin('/app/admin/claims/claim-1')
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...page, changes, address: () => page.router.state.location.pathname }
}

const clickButton = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

describe('ClaimPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the two beers, who disputes the code, and the code', async () => {
    const { container } = review()
    expect(await screen.findByRole('heading', { name: 'Vérifier le code' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Canular Brune' })).toBeInTheDocument()
    expect(screen.getByText('Contestée')).toBeInTheDocument()
    expect(screen.getByText('Proposée')).toBeInTheDocument()
    expect(screen.getByText('Aujourd’hui, par Lucas')).toBeInTheDocument()
    expect(screen.getByText('Code 2 000000 000909')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('gives the code to the right beer', async () => {
    const { changes, address } = review()
    await clickButton('Corriger le code')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([APPROVAL])
  })

  it('says that the right beer has to be checked first', async () => {
    const { address } = review(claimWith(), {
      'PUT /admin/claims/claim-1/approval': refusal(409, 'beerToCheck'),
    })
    await clickButton('Corriger le code')
    expect(await screen.findByRole('alert')).toHaveTextContent('encore à vérifier')
    expect(address()).toBe('/app/admin/claims/claim-1')
  })

  it('leaves the code where it is after a confirmation', async () => {
    const { changes, address } = review()
    await clickButton('Laisser le code où il est')
    const sheet = within(screen.getByRole('dialog', { name: 'Laisser ce code où il est ?' }))
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Laisser le code où il est' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([{ route: 'PUT /admin/claims/claim-1/rejection', body: null }])
  })

  it('finds the beer that the member only named, and keeps the format of the code', async () => {
    const { changes, address, container } = review(TYPED)
    expect(await screen.findByText('Le bon nom, selon Lucas : Factice Ambrée')).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: 'Chercher une fiche' })).toHaveValue(
      'Factice Ambrée',
    )
    expect(await screen.findByRole('link', { name: /codes-barres/ })).toHaveTextContent(
      'La Factice Ambrée9 membres, 2 codes-barres',
    )
    expect(screen.getByRole('button', { name: 'Laisser le code où il est' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('link', { name: /La Factice Ambrée/ }))
    expect(await screen.findByRole('heading', { name: 'La Factice Ambrée' })).toBeInTheDocument()
    await clickButton('Corriger le code')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      {
        route: 'PUT /admin/codes/02000000000909',
        body: {
          beer: 'la-factice-ambree',
          isPack: false,
          format: 'can50',
          volumeCentiliters: 50,
        },
      },
      APPROVAL,
    ])
  })

  it('comes back to the list, not to the search, once the code has moved', async () => {
    stubApi({
      ...ANSWERS,
      'GET /admin/reviews': () => Response.json(reviewsWith({ claims: [TYPED] })),
    })
    const { router } = openAdmin('/app/admin/reviews')
    await userEvent.click(await screen.findByRole('link', { name: /Canular Cerise/ }))
    await userEvent.click(await screen.findByRole('link', { name: /La Factice Ambrée/ }))
    await clickButton('Corriger le code')
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/admin/reviews'))
  })

  it('approves nothing when the code cannot move', async () => {
    const { changes, address } = review(TYPED, {
      'PUT /admin/codes/02000000000909': refusal(409, 'beerToCheck'),
    })
    await userEvent.click(await screen.findByRole('link', { name: /La Factice Ambrée/ }))
    await clickButton('Corriger le code')
    expect(await screen.findByRole('alert')).toHaveTextContent('encore à vérifier')
    expect(changes().map(({ route }) => route)).toEqual(['PUT /admin/codes/02000000000909'])
    expect(address()).toBe('/app/admin/claims/claim-1')
  })

  it('moves nothing when the disputed beer no longer has the code', async () => {
    const { changes, address } = review(TYPED, {
      'GET /admin/beers/canular-cerise': () => Response.json(wholeEntryWith({ codes: [] })),
    })
    await userEvent.click(await screen.findByRole('link', { name: /La Factice Ambrée/ }))
    await clickButton('Corriger le code')
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(changes()).toEqual([])
    expect(address()).toBe('/app/admin/claims/claim-1')
  })

  it('names nobody once the account is deleted', async () => {
    review({ ...TYPED, member: null })
    expect(await screen.findByText('Le bon nom proposé : Factice Ambrée')).toBeInTheDocument()
  })

  it('says when the claim is already handled', async () => {
    review(claimWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
  })
})

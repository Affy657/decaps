import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { ChangeToCheck } from '@/shared/api/client'
import { refusal, stubApi } from '@/shared/test/answers'
import { openAdmin } from './openAdmin'
import { changeWith, reviewsWith } from './testReviews'

const noContent = () => new Response(null, { status: 204 })

function review(change: ChangeToCheck = changeWith(), answers = {}) {
  const requests = stubApi({
    'PUT /admin/change-requests/change-1/approval': noContent,
    'PUT /admin/change-requests/change-1/rejection': noContent,
    'GET /admin/reviews': () => Response.json(reviewsWith({ changeRequests: [change] })),
    ...answers,
  })
  const page = openAdmin('/app/admin/changes/change-1')
  const changes = () => requests.filter(({ route }) => !route.startsWith('GET'))
  return { ...page, changes, address: () => page.router.state.location.pathname }
}

const clickButton = async (name: string) =>
  userEvent.click(await screen.findByRole('button', { name }))

describe('ChangePage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('shows the beer, who suggests the change, and the two values', async () => {
    const { container } = review()
    expect(await screen.findByRole('heading', { name: 'Changement proposé' })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Canular Cerise' })).toBeInTheDocument()
    expect(screen.getByText('Aujourd’hui, par Lucas')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les ajouts de Lucas' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Couleur' })).toBeInTheDocument()
    expect(screen.getByRole('definition', { name: 'Sur sa fiche' })).toHaveTextContent('Blonde')
    expect(screen.getByRole('definition', { name: 'Proposé' })).toHaveTextContent('Rouge')
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each([
    { field: 'name', value: 'Canular Griotte', title: 'Nom', before: 'Canular Cerise' },
    { field: 'brand', value: 'Canular', title: 'Marque', before: 'À préciser' },
    { field: 'variant', value: 'Griotte', title: 'Variante', before: 'À préciser' },
    { field: 'style', value: 'Fruit', title: 'Style', before: 'À préciser', after: 'Fruitée' },
    {
      field: 'alcoholByVolume',
      value: '5.5',
      title: 'Degré',
      before: '4,5\u00a0%',
      after: '5,5\u00a0%',
    },
  ] as const)('writes a change of $field like the beer page', async (change) => {
    const { field, value, title, before } = change
    review(changeWith({ field, value }))
    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getByRole('definition', { name: 'Sur sa fiche' }).textContent).toBe(before)
    expect(screen.getByRole('definition', { name: 'Proposé' }).textContent).toBe(
      'after' in change ? change.after : value,
    )
  })

  it('applies the change', async () => {
    const { changes, address } = review()
    await clickButton('Changer la fiche')
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/change-requests/change-1/approval', body: null },
    ])
  })

  it('stays on the page when the approval is refused', async () => {
    const { address } = review(changeWith(), {
      'PUT /admin/change-requests/change-1/approval': refusal(500, 'unexpected'),
    })
    await clickButton('Changer la fiche')
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
    expect(address()).toBe('/app/admin/changes/change-1')
  })

  it('leaves the beer page as it is after a confirmation', async () => {
    const { changes, address } = review()
    await clickButton('Refuser le changement')
    const sheet = within(screen.getByRole('dialog', { name: 'Refuser ce changement ?' }))
    expect(changes()).toEqual([])
    await userEvent.click(sheet.getByRole('button', { name: 'Refuser le changement' }))
    await waitFor(() => expect(address()).toBe('/app/admin/reviews'))
    expect(changes()).toEqual([
      { route: 'PUT /admin/change-requests/change-1/rejection', body: null },
    ])
  })

  it('says when the change is already handled', async () => {
    review(changeWith({ id: 'another' }))
    expect(await screen.findByRole('heading', { name: 'C’est déjà traité' })).toBeInTheDocument()
  })
})

import { QueryClient } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { OwnedExtra } from '@/shared/api/client'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { ExtrasPage } from './ExtrasPage'
import { ownedExtra } from './testExtras'
import { EXTRAS_KEY } from './useExtras'

const CITRON = ownedExtra('Citron', { rating: 2.5, addedAt: '2026-12-20T20:00:00Z' })
const ORIGINAL = ownedExtra('Original', { rating: 4, liked: true })
const READ = 'GET /me/extras'
const clientOfTest = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })

function open(
  answers: Parameters<typeof stubApi>[0],
  address = '/app/extras',
  client = clientOfTest(),
) {
  const requests = stubApi(answers)
  const router = createMemoryRouter(
    [
      { path: '/app/extras', Component: ExtrasPage },
      { path: '/app/profile', element: 'My profile' },
    ],
    { initialEntries: [address] },
  )
  const { container } = render(<RouterProvider router={router} />, {
    wrapper: withClient(client),
  })
  return { container, requests }
}

const holding =
  (...extras: OwnedExtra[]) =>
  () =>
    Response.json(extras)

const names = () =>
  within(screen.getByRole('list', { name: 'Hors-\u2060série' }))
    .getAllByRole('button')
    .map((can) => can.getAttribute('aria-label')?.split(',')[0])

const press = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))

describe('ExtrasPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('shows my cans like a collection, without the colors of the beers', async () => {
    const { container } = open({ [READ]: holding(CITRON, ORIGINAL) })
    expect(await screen.findByRole('heading', { name: '2 hors-\u2060série' })).toBeInTheDocument()
    expect(names()).toEqual(['Citron', 'Original'])
    expect(screen.queryByRole('group', { name: 'Couleurs' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Filtrer' })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says that the cans come from memory when the server cannot be reached', async () => {
    const client = clientOfTest()
    client.setQueryData(EXTRAS_KEY, [CITRON], { updatedAt: Date.now() - 60_000 })
    open({ [READ]: refusal(503, 'unexpected') }, '/app/extras', client)
    expect(await screen.findByText(/^De mémoire/)).toBeInTheDocument()
    expect(names()).toEqual(['Citron'])
  })

  it('sorts them, with the orders that mean something for a can', async () => {
    open({ [READ]: holding(CITRON, ORIGINAL) })
    await press('Affichage et tri')
    const orders = screen.getByRole('group', { name: 'Trier par' })
    expect(within(orders).getAllByRole('radio')).toHaveLength(4)
    await userEvent.click(within(orders).getByRole('radio', { name: 'Mieux notées' }))
    expect(names()).toEqual(['Original', 'Citron'])
  })

  it('ignores an order that only beers have', async () => {
    open({ [READ]: holding(CITRON, ORIGINAL) }, '/app/extras?order=strongest')
    await screen.findByRole('heading', { name: '2 hors-\u2060série' })
    expect(names()).toEqual(['Citron', 'Original'])
  })

  it('ignores a filter that only beers have', async () => {
    open({ [READ]: holding(CITRON, ORIGINAL) }, '/app/extras?filters=blonde')
    await screen.findByRole('heading', { name: '2 hors-\u2060série' })
    expect(names()).toEqual(['Citron', 'Original'])
  })

  it('finds a can by its name', async () => {
    open({ [READ]: holding(CITRON, ORIGINAL) })
    await press('Chercher une canette')
    await userEvent.type(screen.getByRole('searchbox', { name: 'Chercher une canette' }), 'orig')
    await waitFor(() => expect(names()).toEqual(['Original']))
    await userEvent.type(screen.getByRole('searchbox'), 'zzz')
    expect(
      await screen.findByRole('heading', { name: 'Aucune canette de ce nom' }),
    ).toBeInTheDocument()
  })

  it('opens a can, and saves at once the heart that I give', async () => {
    const { container, requests } = open({
      [READ]: holding(CITRON),
      'PUT /me/extras/Citron': holding({ ...CITRON, liked: true }),
    })
    await press(/^Citron/)
    const sheet = screen.getByRole('dialog', { name: 'Citron' })
    expect(within(sheet).getByText('Boisson énergisante, 25 cl')).toBeInTheDocument()
    expect(
      within(sheet).getByText('Dans tes hors-\u2060série depuis le 20 décembre'),
    ).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
    await press('Aimer cette canette')
    await waitFor(() =>
      expect(requests.at(-1)).toEqual({
        route: 'PUT /me/extras/Citron',
        body: { rating: 2.5, liked: true },
      }),
    )
    expect(await screen.findByRole('button', { name: /^Citron.*aimée/ })).toBeInTheDocument()
  })

  it('keeps a rating still on its way when the heart comes after', async () => {
    const rated = heldAnswer()
    const { requests } = open({
      [READ]: holding(CITRON),
      'PUT /me/extras/Citron': async () => (await rated.promise).clone(),
    })
    await press(/^Citron/)
    fireEvent.change(screen.getByRole('slider'), { target: { value: '4' } })
    await press('Fermer')
    await press(/^Citron/)
    await press('Aimer cette canette')
    rated.release(Response.json([{ ...CITRON, rating: 4 }]))
    await waitFor(() => expect(requests).toHaveLength(3))
    expect(requests.at(-1)?.body).toEqual({ rating: 4, liked: true })
  })

  it('says that an opinion is not saved', async () => {
    open({ [READ]: holding(CITRON), 'PUT /me/extras/Citron': refusal(500, 'unexpected') })
    await press(/^Citron/)
    await press('Aimer cette canette')
    expect(await screen.findByRole('alert')).toHaveTextContent('il n’est pas enregistré')
  })

  it('removes a can after a question', async () => {
    const { requests } = open({
      [READ]: holding(CITRON, ORIGINAL),
      'DELETE /me/extras/Citron': () => new Response(null, { status: 204 }),
    })
    await press(/^Citron/)
    await press('Retirer la canette')
    expect(screen.getByRole('dialog', { name: 'Retirer Citron ?' })).toBeInTheDocument()
    expect(requests).toHaveLength(1)
    await press('Retirer la canette')
    expect(await screen.findByRole('heading', { name: '1 hors-\u2060série' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('keeps the can when I change my mind or when the server refuses', async () => {
    open({ [READ]: holding(CITRON), 'DELETE /me/extras/Citron': refusal(500, 'unexpected') })
    await press(/^Citron/)
    await press('Retirer la canette')
    await press('Garder la canette')
    expect(screen.getByRole('dialog', { name: 'Citron' })).toBeInTheDocument()
    await press('Retirer la canette')
    await press('Retirer la canette')
    expect(await screen.findByRole('alert')).toHaveTextContent('Ça n’a pas marché')
    expect(screen.getByRole('heading', { name: '1 hors-\u2060série' })).toBeInTheDocument()
  })

  it('opens the can again, not the question that I left', async () => {
    open({ [READ]: holding(CITRON) })
    await press(/^Citron/)
    await press('Retirer la canette')
    await press('Fermer')
    await press(/^Citron/)
    expect(screen.getByRole('dialog', { name: 'Citron' })).toBeInTheDocument()
  })

  it('sends me to the scan while I have none', async () => {
    const { container } = open({ [READ]: holding() })
    expect(await screen.findByRole('heading', { name: 'Que de la bière, ici' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Scanner une canette' })).toHaveAttribute(
      'href',
      '/app/scan',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('says when the server does not answer', async () => {
    open({ [READ]: refusal(500, 'unexpected') })
    expect(await screen.findByRole('button', { name: 'Réessayer' })).toBeInTheDocument()
  })

  it('goes back to my profile', async () => {
    open({ [READ]: holding(CITRON) })
    await screen.findByRole('heading', { name: '1 hors-\u2060série' })
    await press('Retour')
    expect(await screen.findByText('My profile')).toBeInTheDocument()
  })
})

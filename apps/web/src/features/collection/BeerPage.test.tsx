import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { BeerFormat } from '@/shared/domain/format'
import { refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { BeerPage } from './BeerPage'
import { collectionOf, ownedBeer } from './testBeers'

function open(address: string) {
  const router = createMemoryRouter(
    [
      { path: '/app/collection', element: null },
      { path: '/app/collection/:beerId', Component: BeerPage },
    ],
    { initialEntries: [address] },
  )
  return { router, ...render(withApp(<RouterProvider router={router} />)) }
}

const formats = (...list: readonly (readonly [BeerFormat, number, string])[]) =>
  list.map(([format, volumeCentiliters, day]) => ({
    format,
    volumeCentiliters,
    addedAt: `2026-12-${day}T20:00:00Z`,
  }))
const AMBER = ownedBeer({
  id: 'la-factice-ambree',
  name: 'La Factice Ambrée',
  color: 'amber',
  style: null,
  alcoholByVolume: 6,
  rating: 4.5,
  formats: formats(['bottle33', 33, '14'], ['bottle25', 25, '16'], ['bottle75', 75, '19']),
})
const noContent = () => new Response(null, { status: 204 })
const ANSWERS = {
  'GET /me/collection': () => Response.json(collectionOf(AMBER, ownedBeer({ id: 'pipeau' }))),
  'PUT /me/collection/pipeau/rating': noContent,
  'DELETE /me/collection/pipeau/rating': noContent,
  'PUT /me/collection/pipeau/like': noContent,
}

describe('BeerPage', () => {
  beforeEach(() => {
    stubApi(ANSWERS)
  })

  afterEach(() => vi.unstubAllGlobals())

  it('shows the beer with every format and its date', async () => {
    const { container } = open('/app/collection/la-factice-ambree')
    expect(await screen.findByRole('heading', { name: 'La Factice Ambrée' })).toHaveFocus()
    expect(screen.getByText('Ambrée, 6 %')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tes 3 formats' })).toBeInTheDocument()
    expect(screen.getByText('14 décembre')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('rates, refines to a half, then removes the rating', async () => {
    open('/app/collection/pipeau')
    const rating = await screen.findByRole('slider', { name: 'Ta note' })
    expect(screen.getByText('À noter')).toBeInTheDocument()
    expect(rating).toHaveAttribute('aria-valuetext', 'pas encore notée')
    const fourth = document.querySelector('[data-star="4"]')
    await userEvent.click(fourth as Element)
    expect(rating).toHaveAttribute('aria-valuetext', '4 sur 5')
    await userEvent.click(document.querySelector('[data-star="4"]') as Element)
    expect(rating).toHaveAttribute('aria-valuetext', '3,5 sur 5')
    await userEvent.click(screen.getByRole('button', { name: 'Retirer' }))
    expect(screen.getByText('À noter')).toBeInTheDocument()
    expect(rating).toHaveFocus()
  })

  it('likes the beer', async () => {
    open('/app/collection/pipeau')
    const like = await screen.findByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('goes back to the same view of the collection', async () => {
    const { router } = open('/app/collection?filters=red')
    await act(() => router.navigate('/app/collection/pipeau'))
    await userEvent.click(await screen.findByRole('button', { name: 'Retour à la collection' }))
    expect(router.state.location.search).toBe('?filters=red')
  })

  it('goes to the collection when the address was opened directly', async () => {
    const { router } = open('/app/collection/pipeau')
    await userEvent.click(await screen.findByRole('button', { name: 'Retour à la collection' }))
    expect(router.state.location.pathname).toBe('/app/collection')
  })

  it('offers the collection when the beer is not in it', async () => {
    open('/app/collection/unknown')
    expect(await screen.findByRole('link', { name: 'Voir ma collection' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })

  it('says when the rating is not saved, and saves it again', async () => {
    stubApi({ ...ANSWERS, 'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected') })
    const { container } = open('/app/collection/pipeau')
    await screen.findByRole('slider', { name: 'Ta note' })
    await userEvent.click(document.querySelector('[data-star="4"]') as Element)
    expect(await screen.findByRole('alert')).toHaveTextContent('Ta note n’est pas enregistrée')
    expect(await axe(container)).toHaveNoViolations()
    stubApi(ANSWERS)
    await userEvent.click(screen.getByRole('button', { name: 'Réessayer' }))
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByRole('slider', { name: 'Ta note' })).toHaveValue('4')
  })

  it('says when the collection cannot be read', async () => {
    stubApi({ 'GET /me/collection': refusal(500, 'unexpected') })
    open('/app/collection/pipeau')
    expect(await screen.findByRole('alert')).toHaveTextContent('Un problème est survenu')
  })
})

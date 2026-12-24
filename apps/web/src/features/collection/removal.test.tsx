import { onlineManager } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Outlet, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { OwnedBeer } from '@/shared/api/client'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { BeerPage } from './BeerPage'
import { CollectionPage } from './CollectionPage'
import { CollectionNotices } from './CollectionNotices'
import { collectionOf, ownedBeer } from './testBeers'

const noContent = () => new Response(null, { status: 204 })
const PIPEAU = ownedBeer({ id: 'pipeau', name: 'Pipeau', rating: 4 })
const AMBER = ownedBeer({
  id: 'ambree',
  name: 'La Factice Ambrée',
  formats: [
    { format: 'bottle33', volumeCentiliters: 33, addedAt: '2026-11-14T20:00:00Z' },
    { format: 'bottle75', volumeCentiliters: 75, addedAt: '2026-12-19T20:00:00Z' },
  ],
})
const AMBER_WITHOUT_75 = { ...AMBER, formats: AMBER.formats.slice(0, 1) }

function Layout() {
  return (
    <>
      <Outlet />
      <CollectionNotices />
    </>
  )
}

function open(beer: string, answers: Parameters<typeof stubApi>[0], start = [PIPEAU, AMBER]) {
  const server = { beers: start }
  const requests = stubApi({
    'GET /me/collection': () => Response.json(collectionOf(...server.beers)),
    ...answers,
  })
  const children = [
    { path: '/app/collection', Component: CollectionPage },
    { path: '/app/collection/:beerId', Component: BeerPage },
  ]
  const router = createMemoryRouter([{ Component: Layout, children }], {
    initialEntries: ['/app/collection', `/app/collection/${beer}`],
  })
  const { container } = render(withApp(<RouterProvider router={router} />))
  const nowHolds = (...beers: OwnedBeer[]) => {
    server.beers = beers
    return noContent()
  }
  const sent = () => requests.map(({ route }) => route).filter((route) => !route.startsWith('GET'))
  return { router, container, sent, nowHolds, server }
}

const press = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))

async function removePipeau() {
  await press('Supprimer la bière')
  const sheet = screen.getByRole('dialog', { name: 'Supprimer Pipeau ?' })
  await userEvent.click(within(sheet).getByRole('button', { name: 'Supprimer la bière' }))
}

describe('removing from the collection', () => {
  afterEach(() => {
    vi.useRealTimers()
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
  })

  it('removes one format, and stays on the beer', async () => {
    const page = open('ambree', {
      'DELETE /me/collection/ambree/formats/bottle75': () =>
        page.nowHolds(PIPEAU, AMBER_WITHOUT_75),
    })
    await press('Supprimer un format ou la bière')
    const sheet = screen.getByRole('dialog', { name: 'Que veux-tu supprimer ?' })
    expect(within(sheet).getByText('Scanné le 14 novembre')).toBeInTheDocument()
    expect(await axe(page.container)).toHaveNoViolations()
    await press('Supprimer Bouteille 75 cl')
    expect(await screen.findByRole('status')).toHaveTextContent('Le 75 cl est supprimé')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ton format' })).toBeInTheDocument()
    expect(page.sent()).toEqual(['DELETE /me/collection/ambree/formats/bottle75'])
  })

  it('gives the format back', async () => {
    const page = open('ambree', {
      'DELETE /me/collection/ambree/formats/bottle75': () =>
        page.nowHolds(PIPEAU, AMBER_WITHOUT_75),
      'POST /me/collection/ambree/formats/bottle75/restore': () => page.nowHolds(PIPEAU, AMBER),
    })
    await press('Supprimer un format ou la bière')
    await press('Supprimer Bouteille 75 cl')
    await press('Annuler')
    expect(await screen.findByRole('heading', { name: 'Tes 2 formats' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    await waitFor(() =>
      expect(page.sent()).toEqual([
        'DELETE /me/collection/ambree/formats/bottle75',
        'POST /me/collection/ambree/formats/bottle75/restore',
      ]),
    )
  })

  it('removes a beer after a warning, and gives it back with its rating', async () => {
    const page = open('pipeau', {
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
      'POST /me/collection/pipeau/restore': () => page.nowHolds(PIPEAU, AMBER),
    })
    await press('Supprimer la bière')
    expect(screen.getByText(/Tu auras 6 secondes pour annuler/)).toBeInTheDocument()
    await press('Garder la bière')
    await removePipeau()
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
    expect(page.router.state.location.pathname).toBe('/app/collection')
    expect(screen.getByRole('status')).toHaveTextContent('Pipeau est supprimée')
    await press('Annuler')
    expect(await screen.findByRole('link', { name: /^Pipeau.*4 sur 5/ })).toBeInTheDocument()
  })

  it('removes a beer with all its formats', async () => {
    const page = open('ambree', { 'DELETE /me/collection/ambree': () => page.nowHolds(PIPEAU) })
    await press('Supprimer un format ou la bière')
    await press('Supprimer toute la bière')
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
    expect(page.sent()).toEqual(['DELETE /me/collection/ambree'])
  })

  it('keeps the beer when the member changes their mind', async () => {
    const page = open('pipeau', {})
    await press('Supprimer la bière')
    await press('Garder la bière')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(page.sent()).toEqual([])
  })

  it('says only that the beer is not removed while there is no network', async () => {
    const page = open('pipeau', { 'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER) })
    await screen.findByRole('button', { name: 'Supprimer la bière' })
    onlineManager.setOnline(false)
    await removePipeau()
    expect(await screen.findByRole('alert')).toHaveTextContent('Pipeau n’est pas supprimée')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    act(() => onlineManager.setOnline(true))
    expect(await screen.findByRole('status')).toHaveTextContent('Pipeau est supprimée')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers to undo for six seconds', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const page = open('ambree', {
      'DELETE /me/collection/ambree/formats/bottle75': () =>
        page.nowHolds(PIPEAU, AMBER_WITHOUT_75),
    })
    await press('Supprimer un format ou la bière')
    await press('Supprimer Bouteille 75 cl')
    await screen.findByRole('status')
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(screen.getByRole('button', { name: 'Annuler' })).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the beer again when the server refuses, and offers to try again', async () => {
    const page = open('pipeau', { 'DELETE /me/collection/pipeau': refusal(500, 'unexpected') })
    await removePipeau()
    expect(await screen.findByRole('alert')).toHaveTextContent('Pipeau n’est pas supprimée')
    expect(await screen.findByRole('heading', { name: '2 bières' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    stubApi({
      'GET /me/collection': () => Response.json(collectionOf(...page.server.beers)),
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
    })
    await press('Réessayer')
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { name: '1 bière' })).toBeInTheDocument()
  })

  it('does not show a beer again while it is being removed', async () => {
    const removed = heldAnswer()
    const page = open('pipeau', { 'DELETE /me/collection/pipeau': () => removed.promise })
    await removePipeau()
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
    removed.release(page.nowHolds(AMBER))
    await waitFor(() => expect(page.sent()).toHaveLength(1))
    expect(screen.getByRole('heading', { name: '1 bière' })).toBeInTheDocument()
  })

  it('forgets a rating that could not be saved once the beer is removed', async () => {
    const page = open('pipeau', {
      'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected'),
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
    })
    await screen.findByRole('slider', { name: 'Ta note' })
    await userEvent.click(document.querySelector('[data-star="2"]') as Element)
    expect(await screen.findByRole('alert')).toHaveTextContent('Ta note n’est pas enregistrée')
    await removePipeau()
    await screen.findByRole('heading', { name: '1 bière' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

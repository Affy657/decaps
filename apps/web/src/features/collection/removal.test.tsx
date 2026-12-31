import { onlineManager } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, Link, Outlet, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { OwnedBeer } from '@/shared/api/client'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { removeVibrator, stubVibrator } from '@/shared/test/vibrator'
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
    {
      format: 'bottle33',
      volumeCentiliters: 33,
      addedAt: '2026-11-14T20:00:00Z',
      correctableCode: null,
    },
    {
      format: 'bottle75',
      volumeCentiliters: 75,
      addedAt: '2026-12-19T20:00:00Z',
      correctableCode: null,
    },
  ],
})
const AMBER_WITHOUT_75 = { ...AMBER, formats: AMBER.formats.slice(0, 1) }

type Server = { beers: OwnedBeer[]; level: number; held: Promise<Response> | null }

function Layout() {
  return (
    <>
      <Outlet />
      <Link to="/app/collection/ambree">Go to the amber beer</Link>
      <CollectionNotices />
    </>
  )
}

function open(beer: string, answers: Parameters<typeof stubApi>[0], start = [PIPEAU, AMBER]) {
  const server: Server = { beers: start, level: 5, held: null }
  const requests = stubApi({
    'GET /me/collection': () => {
      const collection = collectionOf(...server.beers)
      const progress = { ...collection.progress, level: server.level }
      return server.held ?? Response.json({ ...collection, progress })
    },
    ...answers,
  })
  const children = [
    { path: '/app/collection', Component: CollectionPage },
    { path: '/app/collection/:beerId', loader: loadPageTexts, Component: BeerPage },
  ]
  const scan = { path: '/app/scan', element: 'The scan' }
  const router = createMemoryRouter([{ Component: Layout, children }, scan], {
    initialEntries: ['/app/collection', `/app/collection/${beer}`],
  })
  const { container } = render(withApp(<RouterProvider router={router} />))
  const nowHolds = (...beers: OwnedBeer[]) => {
    server.beers = beers
    return noContent()
  }
  const sent = () => requests.map(({ route }) => route).filter((route) => !route.startsWith('GET'))
  const reads = () => requests.filter(({ route }) => route === 'GET /me/collection').length
  return { router, container, sent, reads, nowHolds, server }
}

const press = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole('button', { name }))

async function askToRemove(name: string) {
  await press('Plus d’actions')
  await press(name)
}

async function rate(stars: number) {
  await screen.findByRole('slider', { name: 'Ta note' })
  await userEvent.click(document.querySelector(`[data-star="${stars}"]`) as Element)
}

async function removePipeau() {
  await askToRemove('Supprimer la bière')
  const sheet = screen.getByRole('dialog', { name: 'Supprimer Pipeau ?' })
  await userEvent.click(within(sheet).getByRole('button', { name: 'Supprimer la bière' }))
}

describe('removing from the collection', () => {
  afterEach(() => {
    vi.useRealTimers()
    onlineManager.setOnline(true)
    vi.unstubAllGlobals()
    removeVibrator()
  })

  it('removes one format, and stays on the beer', async () => {
    const page = open('ambree', {
      'DELETE /me/collection/ambree/formats/bottle75': () =>
        page.nowHolds(PIPEAU, AMBER_WITHOUT_75),
    })
    await askToRemove('Supprimer')
    const sheet = screen.getByRole('dialog', { name: 'Que veux-tu supprimer ?' })
    expect(within(sheet).getByText('Scanné le 14 novembre')).toBeInTheDocument()
    expect(await axe(page.container)).toHaveNoViolations()
    const vibrator = stubVibrator()
    await press('Supprimer Bouteille 75 cl')
    expect(vibrator).toHaveBeenCalledOnce()
    expect(await screen.findByRole('status')).toHaveTextContent('Format supprimé : bouteille 75 cl')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Bouteille 75 cl, à trouver' })).toBeInTheDocument()
    expect(page.sent()).toEqual(['DELETE /me/collection/ambree/formats/bottle75'])
  })

  it('keeps the filters of the collection', async () => {
    const page = open('pipeau', {
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
    })
    await act(() => page.router.navigate('/app/collection?layout=list&filters=blonde'))
    await userEvent.click(await screen.findByRole('link', { name: /^Pipeau/ }))
    await removePipeau()
    await waitFor(() => expect(page.router.state.location.pathname).toBe('/app/collection'))
    expect(page.router.state.location.search).toBe('?layout=list&filters=blonde')
  })

  it('gives the format back', async () => {
    const page = open('ambree', {
      'DELETE /me/collection/ambree/formats/bottle75': () =>
        page.nowHolds(PIPEAU, AMBER_WITHOUT_75),
      'POST /me/collection/ambree/formats/bottle75/restore': () => page.nowHolds(PIPEAU, AMBER),
    })
    await askToRemove('Supprimer')
    await press('Supprimer Bouteille 75 cl')
    await press('Annuler')
    expect(await screen.findByRole('button', { name: 'Bouteille 75 cl' })).toBeInTheDocument()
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
    await askToRemove('Supprimer la bière')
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
    await askToRemove('Supprimer')
    await press('Supprimer toute la bière')
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
    expect(page.sent()).toEqual(['DELETE /me/collection/ambree'])
  })

  it('puts the way out last, where a second tap on the menu lands', async () => {
    open('ambree', {})
    await askToRemove('Supprimer')
    const [last] = within(screen.getByRole('dialog')).getAllByRole('button').slice(-1)
    expect(last).toHaveAccessibleName('Garder la bière')
  })

  it('keeps the beer when the member changes their mind', async () => {
    const page = open('pipeau', {})
    await askToRemove('Supprimer la bière')
    await press('Garder la bière')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(page.sent()).toEqual([])
  })

  it('says only that the beer is not removed while there is no network', async () => {
    const page = open('pipeau', { 'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER) })
    await screen.findByRole('button', { name: 'Plus d’actions' })
    onlineManager.setOnline(false)
    await removePipeau()
    expect(await screen.findByRole('alert')).toHaveTextContent('Pipeau n’a pas été supprimée')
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
    await askToRemove('Supprimer')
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
    expect(await screen.findByRole('alert')).toHaveTextContent('Pipeau n’a pas été supprimée')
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
    await rate(2)
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ta note a glissé, elle n’est pas enregistrée',
    )
    await removePipeau()
    await screen.findByRole('heading', { name: '1 bière' })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not offer again to undo an older removal', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const page = open('pipeau', { 'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER) })
    await removePipeau()
    await screen.findByRole('status')
    await act(() => page.router.navigate('/app/scan'))
    act(() => {
      vi.advanceTimersByTime(7000)
    })
    await act(() => page.router.navigate('/app/collection'))
    expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('does not say that a refused removal is done, even after another failure', async () => {
    open('pipeau', {
      'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected'),
      'DELETE /me/collection/ambree': refusal(500, 'unexpected'),
    })
    await rate(2)
    await userEvent.click(await screen.findByRole('link', { name: 'Go to the amber beer' }))
    await screen.findByRole('heading', { name: 'La Factice Ambrée' })
    await askToRemove('Supprimer')
    await press('Supprimer toute la bière')
    expect(await screen.findByRole('heading', { name: '2 bières' })).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Ta note a glissé, elle n’est pas enregistrée',
    )
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('keeps the beer given back while its removal is still being sent', async () => {
    const removed = heldAnswer()
    const givenBack = heldAnswer()
    const page = open('pipeau', {
      'DELETE /me/collection/pipeau': () => removed.promise,
      'POST /me/collection/pipeau/restore': () => givenBack.promise,
    })
    await removePipeau()
    await press('Annuler')
    expect(await screen.findByRole('heading', { name: '2 bières' })).toBeInTheDocument()
    removed.release(noContent())
    await waitFor(() => expect(page.sent()).toHaveLength(2))
    expect(screen.getByRole('heading', { name: '2 bières' })).toBeInTheDocument()
    givenBack.release(noContent())
  })

  it('does not show a second removed beer again while the first is read', async () => {
    const second = heldAnswer()
    const page = open('pipeau', {
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
      'DELETE /me/collection/ambree': () => second.promise,
    })
    await screen.findByRole('button', { name: 'Plus d’actions' })
    const firstRead = heldAnswer()
    page.server.held = firstRead.promise
    await removePipeau()
    await waitFor(() => expect(page.reads()).toBe(2))
    page.server.held = null
    await userEvent.click(await screen.findByRole('link', { name: 'Go to the amber beer' }))
    await screen.findByRole('heading', { name: 'La Factice Ambrée' })
    await askToRemove('Supprimer')
    await press('Supprimer toute la bière')
    await waitFor(() => expect(page.sent()).toHaveLength(2))
    await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
    expect(page.reads()).toBe(2)
    expect(screen.queryByRole('heading', { name: '1 bière' })).not.toBeInTheDocument()
    second.release(page.nowHolds())
    await waitFor(() => expect(page.reads()).toBe(3))
  })

  it('still says that a rating is not saved once the beer is given back', async () => {
    const page = open('pipeau', {
      'PUT /me/collection/pipeau/rating': refusal(500, 'unexpected'),
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
      'POST /me/collection/pipeau/restore': () => page.nowHolds(PIPEAU, AMBER),
    })
    await rate(2)
    await screen.findByRole('alert')
    await removePipeau()
    await press('Annuler')
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ta note a glissé, elle n’est pas enregistrée',
    )
  })

  it('shows the beer again when the server is down, even for the next read', async () => {
    const page = open('pipeau', { 'DELETE /me/collection/pipeau': refusal(400, 'unexpected') })
    await screen.findByRole('button', { name: 'Plus d’actions' })
    page.server.held = Promise.resolve(refusal(400, 'unexpected')())
    await removePipeau()
    expect(await screen.findByRole('alert')).toHaveTextContent('Pipeau n’a pas été supprimée')
    expect(await screen.findByRole('heading', { name: '2 bières' })).toBeInTheDocument()
  })

  it('says that the level went down', async () => {
    const page = open('pipeau', {
      'DELETE /me/collection/pipeau': () => {
        page.server.level = 4
        return page.nowHolds(AMBER)
      },
    })
    await removePipeau()
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(
        'Pipeau est supprimée. Tu repasses au niveau 4.',
      ),
    )
  })

  it('keeps the focus near the notice after the undo', async () => {
    const page = open('pipeau', {
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
      'POST /me/collection/pipeau/restore': () => page.nowHolds(PIPEAU, AMBER),
    })
    await removePipeau()
    await press('Annuler')
    expect(document.body).not.toHaveFocus()
  })

  it('sends the removal when the browser was wrong about the network', async () => {
    const page = open('pipeau', {
      'GET /health/ready': noContent,
      'DELETE /me/collection/pipeau': () => page.nowHolds(AMBER),
    })
    await screen.findByRole('button', { name: 'Plus d’actions' })
    onlineManager.setOnline(false)
    await removePipeau()
    await press('Réessayer')
    expect(await screen.findByRole('status')).toHaveTextContent('Pipeau est supprimée')
  })
})

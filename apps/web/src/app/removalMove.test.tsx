import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { BeerPage } from '@/features/collection/BeerPage'
import { CollectionPage } from '@/features/collection/CollectionPage'
import { catalogBeerWith, collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { moveScreens } from './screenMoves'

const SLOW_MOVE_MS = 50

const moveSlowly: Parameters<typeof moveScreens>[1] = (_, show) => {
  window.setTimeout(show, SLOW_MOVE_MS)
}

const titleOfScreen = () => screen.getByRole('heading', { level: 1 }).textContent

afterEach(() => vi.unstubAllGlobals())

it('removes a beer once its page has left the screen', async () => {
  const pipeau = ownedBeer({ id: 'pipeau', name: 'Pipeau' })
  const kept = ownedBeer({ id: 'postiche', name: 'Postiche' })
  let beers = [pipeau, kept]
  const screenAtRemoval: (string | null)[] = []
  stubApi({
    'GET /me/collection': () => Response.json(collectionOf(...beers)),
    'DELETE /me/collection/pipeau': () => {
      screenAtRemoval.push(titleOfScreen())
      beers = [kept]
      return new Response(null, { status: 204 })
    },
    'GET /beers/pipeau': () => Response.json(catalogBeerWith()),
  })
  const router = createMemoryRouter(
    [
      { path: '/app/collection', Component: CollectionPage },
      { path: '/app/collection/:beerId', loader: loadPageTexts, Component: BeerPage },
    ],
    { initialEntries: ['/app/collection/pipeau'] },
  )
  render(
    withApp(<RouterProvider router={moveScreens(router, moveSlowly)} useTransitions={false} />),
  )
  await userEvent.click(await screen.findByRole('button', { name: 'Plus d’actions' }))
  await userEvent.click(screen.getByRole('button', { name: 'Supprimer la bière' }))

  const sheet = within(screen.getByRole('dialog'))
  await userEvent.click(sheet.getByRole('button', { name: /^Supprimer/ }))

  expect(await screen.findByRole('heading', { name: '1 bière' })).toBeInTheDocument()
  await waitFor(() => expect(screenAtRemoval).toHaveLength(1))
  expect(screenAtRemoval).not.toContain('Pipeau')
})

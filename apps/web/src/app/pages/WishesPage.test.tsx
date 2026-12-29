import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { WishedBeer } from '@/shared/api/client'
import { keepCopy } from '@/shared/api/copies'
import { keepAnswers } from '@/shared/api/keptAnswers'
import { createQueryClient } from '@/shared/api/queryClient'
import { refusal, stubApi } from '@/shared/test/answers'
import { stubCaches } from '@/shared/test/caches'
import { withApp } from '@/shared/test/withApp'
import { withTexts } from '@/shared/test/withTexts'
import { WishesPage } from './WishesPage'

const POSTICHE: WishedBeer = {
  id: 'postiche',
  name: 'Postiche',
  color: 'blonde',
  format: 'bottle33',
  catalogPhoto: null,
}
const PIPEAU: WishedBeer = { ...POSTICHE, id: 'pipeau', name: 'Pipeau', color: null, format: null }

const wishesOf = (count: number): WishedBeer[] =>
  Array.from({ length: count }, (_, place) => ({
    ...POSTICHE,
    id: `beer-${place}`,
    name: `Canular ${place}`,
  }))

function open(client?: QueryClient) {
  const router = createMemoryRouter([{ path: '/app/wishes', Component: WishesPage }], {
    initialEntries: ['/app/wishes'],
  })
  const page = <RouterProvider router={router} />
  return render(
    client === undefined
      ? withApp(page)
      : withTexts(<QueryClientProvider client={client}>{page}</QueryClientProvider>),
  )
}

const openWith = (...wishes: WishedBeer[]) => {
  stubApi({ 'GET /me/wishes': () => Response.json(wishes) })
  return open()
}

describe('WishesPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('shows the beers to find, and opens their pages', async () => {
    const { container } = openWith(POSTICHE, PIPEAU)
    const list = within(await screen.findByRole('list', { name: 'Liste d’envies' }))
    expect(
      list.getAllByRole('link').map((link) => [link.ariaLabel, link.getAttribute('href')]),
    ).toEqual([
      ['Postiche', '/app/collection/postiche'],
      ['Pipeau', '/app/collection/pipeau'],
    ])
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leads to the beers of my friends when nothing is wished yet', async () => {
    const { container } = openWith()
    expect(await screen.findByRole('heading', { name: 'Rien à chasser' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir les bières de mes amis' })).toHaveAttribute(
      'href',
      '/app/activity',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('finds a beer in a long list', async () => {
    openWith(...wishesOf(13))
    await userEvent.type(await screen.findByRole('searchbox'), 'canular 12')
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    await userEvent.type(screen.getByRole('searchbox'), 'x')
    expect(screen.getAllByText('Pas dans ta liste')[0]).toBeInTheDocument()
  })

  it('draws a very long list in steps', async () => {
    openWith(...wishesOf(70))
    await userEvent.click(await screen.findByRole('button', { name: 'Voir les 10 suivantes' }))
    expect(screen.getAllByRole('listitem')).toHaveLength(70)
    expect(screen.queryByRole('button', { name: /suivante/ })).not.toBeInTheDocument()
  })

  it('reads the list again after a failure', async () => {
    let answer = refusal(500, 'unexpected')
    stubApi({ 'GET /me/wishes': () => answer() })
    open()
    const retry = await screen.findByRole('button', { name: 'Réessayer' })
    answer = () => Response.json([POSTICHE])
    await userEvent.click(retry)
    expect(await screen.findByRole('link', { name: 'Postiche' })).toBeInTheDocument()
  })
  it('stays on the phone for the next time that the app opens', async () => {
    const keptAddresses = stubCaches()
    keepCopy('profile', { username: 'Adrien' })
    const client = createQueryClient()
    await keepAnswers(client, '1.0.0')
    stubApi({ 'GET /me/wishes': () => Response.json([POSTICHE]) })
    open(client)
    expect(await screen.findByRole('link', { name: 'Postiche' })).toBeInTheDocument()
    await vi.waitFor(async () => expect(await keptAddresses()).toHaveLength(1))
  })
})

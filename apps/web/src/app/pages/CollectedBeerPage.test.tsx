import { QueryClient } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { stubApi } from '@/shared/test/answers'
import { withClient } from '@/shared/test/withApp'
import { withTexts } from '@/shared/test/withTexts'
import { CollectedBeerPage } from './CollectedBeerPage'

const FIRST = ownedBeer({ id: 'pipeau' })

describe('CollectedBeerPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each([
    [[FIRST], 1],
    [[FIRST, ownedBeer({ id: 'bobard' })], 0],
  ])('suggests to install the app on the page of the first beer only', async (beers, count) => {
    stubApi({ 'GET /me/collection': () => Response.json(collectionOf(...beers)) })
    const Client = withClient(new QueryClient({ defaultOptions: { queries: { retry: false } } }))
    const router = createMemoryRouter(
      [{ path: '/app/collection/:beerId', loader: loadPageTexts, Component: CollectedBeerPage }],
      { initialEntries: ['/app/collection/pipeau'] },
    )
    render(<Client>{withTexts(<RouterProvider router={router} />)}</Client>)
    await screen.findByRole('button', { name: 'Aimer cette bière' })
    expect(screen.queryAllByRole('button', { name: 'Installer l’appli' })).toHaveLength(count)
  })
})

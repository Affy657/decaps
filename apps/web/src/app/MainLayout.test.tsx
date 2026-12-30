import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { BeerPage } from '@/features/collection/BeerPage'
import { collectionOf, ownedBeer } from '@/features/collection/testBeers'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { heldAnswer, refusal, stubApi } from '@/shared/test/answers'
import { withApp } from '@/shared/test/withApp'
import { MainLayout } from './MainLayout'

const noContent = () => new Response(null, { status: 204 })
const COLLECTION = { 'GET /me/collection': () => Response.json(collectionOf(ownedBeer())) }

describe('MainLayout', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('says on every page that a rating is not saved, until it is', async () => {
    stubApi({ ...COLLECTION, 'PUT /me/collection/postiche/rating': refusal(500, 'unexpected') })
    const children = [
      { path: '/app/collection/:beerId', loader: loadPageTexts, Component: BeerPage },
      { path: '/app/activity', element: 'The friends' },
    ]
    const router = createMemoryRouter([{ Component: MainLayout, children }], {
      initialEntries: ['/app/collection/postiche'],
    })
    const { container } = render(withApp(<RouterProvider router={router} />))
    await screen.findByRole('slider', { name: 'Ta note' })
    await userEvent.click(document.querySelector('[data-star="4"]') as Element)
    await userEvent.click(screen.getByRole('link', { name: 'Amis' }))
    expect(screen.getByText('The friends')).toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Ta note a glissé, elle n’est pas enregistrée',
    )
    expect(await axe(container)).toHaveNoViolations()

    const saved = heldAnswer()
    stubApi({ 'PUT /me/collection/postiche/rating': () => saved.promise })
    const retry = screen.getByRole('button', { name: 'Réessayer' })
    await userEvent.click(retry)
    await waitFor(() => expect(retry).toHaveAttribute('aria-busy', 'true'))
    expect(retry).toHaveFocus()
    saved.release(noContent())
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
})

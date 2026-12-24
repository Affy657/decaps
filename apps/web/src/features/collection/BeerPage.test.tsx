import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { withApp } from '@/shared/test/withApp'
import { BeerPage } from './BeerPage'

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

describe('BeerPage', () => {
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
})

import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { playSound } from '@/shared/feedback/sounds'
import { vibrate } from '@/shared/feedback/vibrations'
import { endAnimation } from '@/shared/test/animations'
import { withTexts } from '@/shared/test/withTexts'
import { CommonCap } from './CommonCap'
import styles from './CommonCap.module.css'

vi.mock('@/shared/feedback/vibrations')
vi.mock('@/shared/feedback/sounds')

const COMPARISON = '/app/members/Lucas/comparison'

function showCap(beerCount: number) {
  const router = createMemoryRouter(
    [
      { path: COMPARISON, element: <CommonCap username="Lucas" beerCount={beerCount} /> },
      { path: '*', element: 'Beers' },
    ],
    { initialEntries: [COMPARISON] },
  )
  const { container } = render(withTexts(<RouterProvider router={router} />))
  const coin = container.querySelector(`.${styles['coin']}`)
  if (coin === null) throw new Error('There is no cap.')
  return { router, coin }
}

describe('CommonCap', () => {
  it('spins like a coin, then opens the beers in common', async () => {
    const { router, coin } = showCap(2)
    fireEvent.click(screen.getByRole('link', { name: '2 bières en commun' }))
    expect(coin).toHaveClass(styles['spinning'] ?? '')
    expect(vibrate).toHaveBeenCalledWith('land')
    expect(playSound).toHaveBeenCalledWith('clink')
    endAnimation(screen.getByText('en commun'))
    expect(router.state.location.pathname).toBe(COMPARISON)
    endAnimation(coin)
    expect(await screen.findByText('Beers')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`${COMPARISON}/beers`)
  })

  it('leaves a click that opens a new tab to the browser', () => {
    const { coin } = showCap(2)
    const link = screen.getByRole('link', { name: '2 bières en commun' })
    link.addEventListener('click', (event) => event.preventDefault())
    fireEvent.click(link, { ctrlKey: true })
    expect(coin).not.toHaveClass(styles['spinning'] ?? '')
  })

  it('spins and stays there when there is nothing in common', () => {
    const { router, coin } = showCap(0)
    fireEvent.click(coin)
    expect(coin).toHaveClass(styles['spinning'] ?? '')
    endAnimation(coin)
    expect(coin).not.toHaveClass(styles['spinning'] ?? '')
    expect(router.state.location.pathname).toBe(COMPARISON)
  })
})

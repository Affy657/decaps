import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ScannedBeer } from '@/shared/api/client'
import { BeerCard } from './BeerCard'

const blonde: ScannedBeer = {
  id: 'la-factice-blonde',
  name: 'La Factice Blonde',
  brand: 'La Factice',
  variant: 'Blonde',
  style: 'Abbaye',
  color: 'blonde',
  alcoholByVolume: 6.6,
  container: 'bottle33',
  volumeCentiliters: 33,
  labelColor: '#f4e7c8',
  capColor: '#5a1520',
}

describe('BeerCard', () => {
  it('shows the name and the facts in French', () => {
    render(<BeerCard beer={blonde} />)
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, Abbaye, 6,6 %, 33 cl')).toBeInTheDocument()
  })

  it('leaves out an unknown alcohol level', () => {
    render(<BeerCard beer={{ ...blonde, alcoholByVolume: null }} />)
    expect(screen.getByText('Blonde, Abbaye, 33 cl')).toBeInTheDocument()
  })

  it('leaves out an unknown volume', () => {
    render(<BeerCard beer={{ ...blonde, volumeCentiliters: null }} />)
    expect(screen.getByText('Blonde, Abbaye, 6,6 %')).toBeInTheDocument()
  })

  it('draws the format of the scanned code', () => {
    const { container } = render(<BeerCard beer={{ ...blonde, container: 'can50' }} />)
    expect(container.querySelector('use')).toHaveAttribute('href', '/silhouettes.svg#can50')
  })
})

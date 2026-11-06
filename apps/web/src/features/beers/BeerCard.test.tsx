import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ScannedBeer } from '@/shared/api/client'
import { BeerCard } from './BeerCard'

const leffe: ScannedBeer = {
  id: 'leffe-blonde',
  name: 'Leffe Blonde',
  brand: 'Leffe',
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
    render(<BeerCard beer={leffe} />)
    expect(screen.getByRole('heading', { name: 'Leffe Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, Abbaye, 6,6 %, 33 cl')).toBeInTheDocument()
  })

  it('leaves out an unknown alcohol level', () => {
    render(<BeerCard beer={{ ...leffe, alcoholByVolume: null }} />)
    expect(screen.getByText('Blonde, Abbaye, 33 cl')).toBeInTheDocument()
  })

  it('leaves out an unknown volume', () => {
    render(<BeerCard beer={{ ...leffe, volumeCentiliters: null }} />)
    expect(screen.getByText('Blonde, Abbaye, 6,6 %')).toBeInTheDocument()
  })

  it('draws the format of the scanned code', () => {
    const { container } = render(<BeerCard beer={{ ...leffe, container: 'can50' }} />)
    expect(container.querySelector('use')).toHaveAttribute('href', '/silhouettes.svg#can50')
  })
})

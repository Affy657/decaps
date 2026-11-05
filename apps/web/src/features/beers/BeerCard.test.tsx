import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { BeerResponse } from '@/shared/api/client'
import { BeerCard } from './BeerCard'

const leffe: BeerResponse = {
  id: 'leffe-blonde',
  name: 'Leffe Blonde',
  brand: 'Leffe',
  variant: 'Blonde',
  style: 'Abbaye',
  color: 'blonde',
  alcoholByVolume: 6.6,
  defaultContainer: 'bottle33',
  labelColor: '#f4e7c8',
  capColor: '#5a1520',
}

describe('BeerCard', () => {
  it('shows the name and the facts in French', () => {
    render(<BeerCard beer={leffe} />)
    expect(screen.getByRole('heading', { name: 'Leffe Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, Abbaye, 6,6 %')).toBeInTheDocument()
  })

  it('leaves out an unknown alcohol level', () => {
    render(<BeerCard beer={{ ...leffe, alcoholByVolume: null }} />)
    expect(screen.getByText('Blonde, Abbaye')).toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ScannedBeer } from '@/shared/api/client'
import type { Language } from '@/shared/i18n/languages'
import { withTexts } from '@/shared/test/withTexts'
import { BeerCard } from './BeerCard'

const blonde: ScannedBeer = {
  id: 'la-factice-blonde',
  name: 'La Factice Blonde',
  brand: 'La Factice',
  variant: 'Blonde',
  style: 'abbey',
  color: 'blonde',
  alcoholByVolume: 6.6,
  container: 'bottle33',
  volumeCentiliters: 33,
  labelColor: '#f4e7c8',
  capColor: '#5a1520',
}

const renderCard = (beer: ScannedBeer, language?: Language) =>
  render(withTexts(<BeerCard beer={beer} />, language))

describe('BeerCard', () => {
  it('shows the name and the facts in French', () => {
    renderCard(blonde)
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, bière d’abbaye, 6,6 %, 33 cl')).toBeInTheDocument()
  })

  it('shows the name as is and the facts in English', () => {
    renderCard(blonde, 'en')
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, abbey beer, 6.6%, 33 cl')).toBeInTheDocument()
  })

  it('leaves out a missing style', () => {
    renderCard({ ...blonde, style: null })
    expect(screen.getByText('Blonde, 6,6 %, 33 cl')).toBeInTheDocument()
  })

  it('leaves out an unknown alcohol level', () => {
    renderCard({ ...blonde, alcoholByVolume: null })
    expect(screen.getByText('Blonde, bière d’abbaye, 33 cl')).toBeInTheDocument()
  })

  it('leaves out an unknown volume', () => {
    renderCard({ ...blonde, volumeCentiliters: null })
    expect(screen.getByText('Blonde, bière d’abbaye, 6,6 %')).toBeInTheDocument()
  })

  it('draws the format of the scanned code', () => {
    const { container } = renderCard({ ...blonde, container: 'can50' })
    expect(container.querySelector('use')).toHaveAttribute('href', '/silhouettes.svg#can50')
  })
})

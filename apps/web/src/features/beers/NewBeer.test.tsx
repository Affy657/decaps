import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { ScannedBeer } from '@/shared/api/client'
import type { Language } from '@/shared/i18n/languages'
import { withTexts } from '@/shared/test/withTexts'
import { NewBeer } from './NewBeer'

const blonde: ScannedBeer = {
  id: 'la-factice-blonde',
  name: 'La Factice Blonde',
  brand: 'La Factice',
  variant: 'Blonde',
  style: 'lager',
  color: 'blonde',
  alcoholByVolume: 5.5,
  format: 'can50',
  volumeCentiliters: 50,
}

function renderNewBeer(beer: ScannedBeer, language?: Language, onScanAgain = vi.fn()) {
  render(
    withTexts(
      <MemoryRouter>
        <main>
          <NewBeer beer={beer} onScanAgain={onScanAgain} />
        </main>
      </MemoryRouter>,
      language,
    ),
  )
  return onScanAgain
}

describe('NewBeer', () => {
  it('celebrates the beer with its name and its facts', () => {
    renderNewBeer(blonde)
    expect(screen.getByRole('heading', { name: 'Nouvelle bière' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, lager, 5,5 %')).toBeInTheDocument()
    expect(screen.getByText('50 cl')).toBeInTheDocument()
  })

  it('speaks English and keeps the name of the beer', () => {
    renderNewBeer(blonde, 'en')
    expect(screen.getByRole('heading', { name: 'New beer' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.getByText('Blonde, lager, 5.5%')).toBeInTheDocument()
  })

  it('leaves out the facts it does not know', () => {
    renderNewBeer({ ...blonde, style: null, alcoholByVolume: null, volumeCentiliters: null })
    expect(screen.getByText('Blonde')).toBeInTheDocument()
    expect(screen.queryByText(/cl$/)).not.toBeInTheDocument()
    expect(screen.getByText('Canette')).toBeInTheDocument()
  })

  it('names the beer even when the format of its code is unknown', () => {
    renderNewBeer({ ...blonde, format: null, volumeCentiliters: null })
    expect(screen.getByRole('heading', { name: 'La Factice Blonde' })).toBeInTheDocument()
    expect(screen.queryByText('Canette')).not.toBeInTheDocument()
    expect(screen.queryByRole('img', { name: /Factice/ })).not.toBeInTheDocument()
  })

  it('shows the photo of the scanned format', () => {
    renderNewBeer(blonde)
    expect(screen.getByRole('img', { name: 'Canette de La Factice Blonde' })).toHaveAttribute(
      'src',
      expect.stringContaining('la-factice-blonde-can50'),
    )
  })

  it('shows the cap of the app when there is no photo yet', () => {
    renderNewBeer({ ...blonde, name: 'Sans Photo' })
    expect(screen.queryByRole('img', { name: /Sans Photo/ })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sans Photo' })).toBeInTheDocument()
  })

  it('takes a rating and a heart right away', async () => {
    renderNewBeer(blonde)
    const heart = screen.getByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(heart)
    expect(heart).toHaveAttribute('aria-pressed', 'true')
    const thirdStar = document.querySelectorAll('[data-star]')[2] as HTMLElement
    await userEvent.click(thirdStar)
    expect(screen.getByRole('slider', { name: 'Ta note' })).toHaveAttribute(
      'aria-valuetext',
      '3 sur 5',
    )
  })

  it('puts the collection first and another scan second', async () => {
    const onScanAgain = renderNewBeer(blonde)
    expect(screen.getByRole('link', { name: 'Voir ma collection' })).toHaveAttribute(
      'href',
      '/app/collection',
    )
    await userEvent.click(screen.getByRole('button', { name: 'Scanner une autre' }))
    expect(onScanAgain).toHaveBeenCalledOnce()
  })

  it('has no accessibility violation', async () => {
    renderNewBeer(blonde)
    expect(await axe(document.body)).toHaveNoViolations()
  })
})

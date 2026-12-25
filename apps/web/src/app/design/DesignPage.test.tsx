import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { DesignPage } from './DesignPage'

const renderDesignPage = () =>
  render(
    withTexts(
      <MemoryRouter>
        <DesignPage />
      </MemoryRouter>,
    ),
  )

const lightTheme = () => within(screen.getByRole('region', { name: 'Clair' }))

describe('DesignPage', () => {
  it('shows each component in its own section, in both themes', () => {
    renderDesignPage()
    expect(screen.getAllByRole('region', { name: 'StarRating' })).toHaveLength(2)
    expect(lightTheme().getAllByRole('region', { name: 'StarRating' })).toHaveLength(1)
  })

  it('selects one beer color at a time', async () => {
    renderDesignPage()
    const theme = lightTheme()
    await userEvent.click(theme.getByRole('button', { name: 'Brune' }))
    expect(theme.getByRole('button', { name: 'Brune' })).toHaveAttribute('aria-pressed', 'true')
    expect(theme.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches a lamp', async () => {
    renderDesignPage()
    const lamps = within(lightTheme().getByRole('region', { name: 'LightButton' }))
    await userEvent.click(lamps.getByRole('button', { name: 'Allumer la lampe' }))
    expect(lamps.getAllByRole('button', { name: 'Éteindre la lampe' })).toHaveLength(2)
  })

  it('flips a switch and its opposite', async () => {
    renderDesignPage()
    const switches = within(lightTheme().getByRole('region', { name: 'Toggle' }))
    const sounds = switches.getByRole('switch', { name: 'Sons' })
    const vibrations = switches.getByRole('switch', { name: 'Vibrations' })
    expect(sounds).toBeChecked()
    await userEvent.click(vibrations)
    expect(sounds).not.toBeChecked()
    expect(vibrations).toBeChecked()
  })

  it('toggles the like', async () => {
    renderDesignPage()
    const like = lightTheme().getByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens and closes the sheet', async () => {
    renderDesignPage()
    await userEvent.click(lightTheme().getByRole('button', { name: 'Ouvrir la feuille' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Fermer' }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

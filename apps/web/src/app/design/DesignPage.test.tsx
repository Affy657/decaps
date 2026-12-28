import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { keepLanguageChoice } from '@/shared/i18n/languages'
import { loadPageTexts } from '@/shared/i18n/pageTexts'
import { withTexts } from '@/shared/test/withTexts'
import { DesignPage } from './DesignPage'

async function renderDesignPage() {
  keepLanguageChoice('fr')
  const router = createMemoryRouter([
    { path: '/', loader: loadPageTexts, Component: DesignPage, HydrateFallback: () => null },
  ])
  render(withTexts(<RouterProvider router={router} />))
  await screen.findByRole('region', { name: 'Clair' })
}

const lightTheme = () => within(screen.getByRole('region', { name: 'Clair' }))

describe('DesignPage', () => {
  it('shows each component in its own section, in both themes', async () => {
    await renderDesignPage()
    expect(screen.getAllByRole('region', { name: 'StarRating' })).toHaveLength(2)
    expect(lightTheme().getAllByRole('region', { name: 'StarRating' })).toHaveLength(1)
  })

  it('selects one beer color at a time', async () => {
    await renderDesignPage()
    const theme = lightTheme()
    await userEvent.click(theme.getByRole('button', { name: 'Brune' }))
    expect(theme.getByRole('button', { name: 'Brune' })).toHaveAttribute('aria-pressed', 'true')
    expect(theme.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('switches a lamp', async () => {
    await renderDesignPage()
    const lamps = within(lightTheme().getByRole('region', { name: 'LightButton' }))
    await userEvent.click(lamps.getByRole('button', { name: 'Allumer la lampe' }))
    expect(lamps.getAllByRole('button', { name: 'Éteindre la lampe' })).toHaveLength(2)
  })

  it('flips a switch and its opposite', async () => {
    await renderDesignPage()
    const switches = within(lightTheme().getByRole('region', { name: 'Toggle' }))
    const sounds = switches.getByRole('switch', { name: 'Sons' })
    const vibrations = switches.getByRole('switch', { name: 'Vibrations' })
    expect(sounds).toBeChecked()
    await userEvent.click(vibrations)
    expect(sounds).not.toBeChecked()
    expect(vibrations).toBeChecked()
  })

  it('toggles the like', async () => {
    await renderDesignPage()
    const like = lightTheme().getByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens and closes the sheet', async () => {
    await renderDesignPage()
    await userEvent.click(lightTheme().getByRole('button', { name: 'Ouvrir la feuille' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Fermer' }),
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

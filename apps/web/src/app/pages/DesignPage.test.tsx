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

const lightTheme = () =>
  within(screen.getByRole('heading', { name: 'Clair' }).parentElement as HTMLElement)

describe('DesignPage', () => {
  it('selects one beer color at a time', async () => {
    renderDesignPage()
    const theme = lightTheme()
    await userEvent.click(theme.getByRole('button', { name: 'Brune' }))
    expect(theme.getByRole('button', { name: 'Brune' })).toHaveAttribute('aria-pressed', 'true')
    expect(theme.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'false')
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
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

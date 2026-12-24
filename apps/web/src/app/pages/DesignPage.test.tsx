import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { withTexts } from '@/shared/test/withTexts'
import { DesignPage } from './DesignPage'

const lightTheme = () =>
  within(screen.getByRole('heading', { name: 'Clair' }).parentElement as HTMLElement)

describe('DesignPage', () => {
  it('filters the silhouettes by beer color', async () => {
    render(withTexts(<DesignPage />))
    const theme = lightTheme()
    await userEvent.click(theme.getByRole('button', { name: 'Brune' }))
    expect(theme.getByRole('button', { name: 'Brune' })).toHaveAttribute('aria-pressed', 'true')
    expect(theme.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles the like', async () => {
    render(withTexts(<DesignPage />))
    const like = lightTheme().getByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens and closes the sheet', async () => {
    render(withTexts(<DesignPage />))
    await userEvent.click(lightTheme().getByRole('button', { name: 'Ouvrir la feuille' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

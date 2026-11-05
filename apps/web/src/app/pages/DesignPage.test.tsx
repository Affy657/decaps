import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it } from 'vitest'
import { DesignPage } from './DesignPage'

function openDialog(this: HTMLDialogElement) {
  this.setAttribute('open', '')
}

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = openDialog
})

const lightTheme = () =>
  within(screen.getByRole('heading', { name: 'Clair' }).parentElement as HTMLElement)

describe('DesignPage', () => {
  it('filters the silhouettes by beer color', async () => {
    render(<DesignPage />)
    const theme = lightTheme()
    await userEvent.click(theme.getByRole('button', { name: 'Brune' }))
    expect(theme.getByRole('button', { name: 'Brune' })).toHaveAttribute('aria-pressed', 'true')
    expect(theme.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('toggles the like', async () => {
    render(<DesignPage />)
    const like = lightTheme().getByRole('button', { name: 'Aimer cette bière' })
    await userEvent.click(like)
    expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  it('opens and closes the sheet', async () => {
    render(<DesignPage />)
    await userEvent.click(lightTheme().getByRole('button', { name: 'Ouvrir la feuille' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

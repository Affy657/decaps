import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Sheet } from './Sheet'

const TITLE = "C'est laquelle ?"

describe('Sheet', () => {
  it('shows its title and content when open', () => {
    render(
      <Sheet open title={TITLE} closeLabel="Fermer" onClose={() => undefined}>
        Choisis la bonne bière.
      </Sheet>,
    )
    expect(screen.getByRole('dialog', { name: TITLE })).toBeInTheDocument()
    expect(screen.getByText('Choisis la bonne bière.')).toBeInTheDocument()
  })

  it('renders nothing visible when closed', () => {
    render(
      <Sheet open={false} title={TITLE} closeLabel="Fermer" onClose={() => undefined}>
        Contenu
      </Sheet>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('calls onClose when the scrim is pressed', async () => {
    const onClose = vi.fn()
    render(
      <Sheet open title={TITLE} closeLabel="Fermer" onClose={onClose}>
        Contenu
      </Sheet>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('reports a close coming from the browser', () => {
    const onClose = vi.fn()
    render(
      <Sheet open title={TITLE} closeLabel="Fermer" onClose={onClose}>
        Contenu
      </Sheet>,
    )
    fireEvent(screen.getByRole('dialog'), new Event('close'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes the native dialog without reporting it back', () => {
    const onClose = vi.fn()
    const sheet = (open: boolean) => (
      <Sheet open={open} title={TITLE} closeLabel="Fermer" onClose={onClose}>
        Contenu
      </Sheet>
    )
    const { rerender } = render(sheet(true))
    rerender(sheet(false))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stays open when its content is pressed', async () => {
    const onClose = vi.fn()
    render(
      <Sheet open title={TITLE} closeLabel="Fermer" onClose={onClose}>
        Contenu
      </Sheet>,
    )
    await userEvent.click(screen.getByText('Contenu'))
    expect(onClose).not.toHaveBeenCalled()
  })
})

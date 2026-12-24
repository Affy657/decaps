import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Sheet } from './Sheet'

const TITLE = 'Which one is it?'

describe('Sheet', () => {
  it('shows its title and content when open', () => {
    render(
      <Sheet open title={TITLE} closeLabel="Close" onClose={() => undefined}>
        Pick the right beer.
      </Sheet>,
    )
    expect(screen.getByRole('dialog', { name: TITLE })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: TITLE })).toHaveFocus()
    expect(screen.getByText('Pick the right beer.')).toBeInTheDocument()
  })

  it('renders nothing visible when closed', () => {
    render(
      <Sheet open={false} title={TITLE} closeLabel="Close" onClose={() => undefined}>
        Content
      </Sheet>,
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('has no accessibility violation', async () => {
    const { container } = render(
      <Sheet open title={TITLE} closeLabel="Close" onClose={() => undefined} footer="Two beers">
        Content
      </Sheet>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('calls onClose from the button and from the scrim', async () => {
    const onClose = vi.fn()
    render(
      <Sheet open title={TITLE} closeLabel="Close" onClose={onClose}>
        Content
      </Sheet>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    await userEvent.click(screen.getByRole('button', { hidden: true, name: '' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('reports a close coming from the browser', () => {
    const onClose = vi.fn()
    render(
      <Sheet open title={TITLE} closeLabel="Close" onClose={onClose}>
        Content
      </Sheet>,
    )
    fireEvent(screen.getByRole('dialog'), new Event('close'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes the native dialog without reporting it back', () => {
    const onClose = vi.fn()
    const sheet = (open: boolean) => (
      <Sheet open={open} title={TITLE} closeLabel="Close" onClose={onClose}>
        Content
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
      <Sheet open title={TITLE} closeLabel="Close" onClose={onClose}>
        Content
      </Sheet>,
    )
    await userEvent.click(screen.getByText('Content'))
    expect(onClose).not.toHaveBeenCalled()
  })
})

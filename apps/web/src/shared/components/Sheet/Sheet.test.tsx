import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Activity } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Sheet } from './Sheet'

const TITLE = 'Which one is it?'

function sheet(open: boolean, onClose = () => undefined) {
  return (
    <Sheet open={open} title={TITLE} closeLabel="Close" onClose={onClose}>
      Content
    </Sheet>
  )
}

function slideAway() {
  const animation = new EventTarget()
  const finished = new Promise<void>((resolve) => {
    animation.addEventListener('finish', () => resolve())
  })
  vi.spyOn(Element.prototype, 'getAnimations').mockReturnValue([
    { finished } as unknown as Animation,
  ])
  return { finished, finish: () => animation.dispatchEvent(new Event('finish')) }
}

afterEach(() => {
  vi.restoreAllMocks()
})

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

  it('ignores the second tap of a double tap while it slides in', async () => {
    const onClose = vi.fn()
    const getAnimations = vi
      .spyOn(Element.prototype, 'getAnimations')
      .mockReturnValue([{ playState: 'running' } as Animation])
    render(sheet(true, onClose))
    const scrim = screen.getByRole('button', { hidden: true, name: '' })
    await userEvent.click(scrim)
    expect(onClose).not.toHaveBeenCalled()
    getAnimations.mockReturnValue([])
    await userEvent.click(scrim)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('reports a close coming from the browser', () => {
    const onClose = vi.fn()
    render(
      <Sheet open title={TITLE} closeLabel="Close" onClose={onClose}>
        Content
      </Sheet>,
    )
    act(() => screen.getByRole<HTMLDialogElement>('dialog').close())
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('says when it has slid away, once the focus is back', async () => {
    const onClosed = vi.fn()
    const sheetThen = (open: boolean) => (
      <Sheet open={open} title={TITLE} closeLabel="Close" onClose={vi.fn()} onClosed={onClosed}>
        Content
      </Sheet>
    )
    const { rerender } = render(sheetThen(true))
    expect(onClosed).not.toHaveBeenCalled()
    rerender(sheetThen(false))
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce())
  })

  it('asks before the browser closes it, so that it can slide away', () => {
    const onClose = vi.fn()
    render(sheet(true, onClose))
    const isLetThrough = fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true }),
    )
    expect(isLetThrough).toBe(false)
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('leaves the cancel of a field to the field', () => {
    const onClose = vi.fn()
    render(sheet(true, onClose))
    fireEvent(screen.getByText('Content'), new Event('cancel', { bubbles: true, cancelable: true }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('shows itself again when it has to stay open', () => {
    render(sheet(true))
    act(() => screen.getByRole<HTMLDialogElement>('dialog').close())
    expect(screen.getByRole('dialog', { name: TITLE })).toHaveAttribute('open')
  })

  it('closes the native dialog without reporting it back', () => {
    const onClose = vi.fn()
    const { rerender } = render(sheet(true, onClose))
    rerender(sheet(false, onClose))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onClose).not.toHaveBeenCalled()
  })

  it('stays above the page until it has slid away, out of reach', async () => {
    const slide = slideAway()
    const { container, rerender } = render(sheet(true))
    rerender(sheet(false))
    expect(screen.getByText('Content')).toBeInTheDocument()
    expect(container.querySelector('dialog')).toHaveAttribute('inert')
    expect(container.querySelector('dialog')).toHaveAttribute('open')

    slide.finish()
    await waitFor(() => expect(screen.queryByText('Content')).not.toBeInTheDocument())
    expect(container.querySelector('dialog')).not.toHaveAttribute('open')
  })

  it('lets go of the page when the screen that holds it is put aside while it slides away', () => {
    slideAway()
    const { container, rerender } = render(<Activity>{sheet(true)}</Activity>)
    rerender(<Activity mode="hidden">{sheet(false)}</Activity>)
    expect(container.querySelector('dialog')).not.toHaveAttribute('open')
  })

  it('does not change its words while it slides away', () => {
    slideAway()
    const { rerender } = render(sheet(true))
    rerender(
      <Sheet open={false} title="Nothing left" closeLabel="Close" onClose={() => undefined}>
        Empty
      </Sheet>,
    )
    expect(screen.getByText(TITLE)).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('stays filled when it reopens while it slides away', async () => {
    const slide = slideAway()
    const { rerender } = render(sheet(true))
    rerender(sheet(false))
    rerender(sheet(true))
    await act(async () => {
      slide.finish()
      await slide.finished
    })
    expect(screen.getByRole('dialog', { name: TITLE })).toBeInTheDocument()
    expect(screen.getByText('Content')).toBeInTheDocument()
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

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Heart } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { IconButton } from './IconButton'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

describe('IconButton', () => {
  it('exposes its label to assistive technology', () => {
    render(<IconButton icon={Heart} ariaLabel="Like this beer" />)
    expect(screen.getByRole('button', { name: 'Like this beer' })).toBeInTheDocument()
  })

  it('reports its pressed state when it is a toggle', () => {
    render(<IconButton icon={Heart} ariaLabel="Like this beer" pressed />)
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
  })

  it('stays a plain button when it is not a toggle', () => {
    render(<IconButton icon={Heart} ariaLabel="Like this beer" />)
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed')
  })

  it.each(['plain', 'raised', 'highlighted'] as const)('is accessible when %s', async (variant) => {
    const { container } = render(
      <IconButton icon={Heart} ariaLabel="Like this beer" variant={variant} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('writes how many choices wait behind it, and nothing for none', () => {
    const { rerender } = render(<IconButton icon={Heart} ariaLabel="Filter" count={2} />)
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveTextContent('2')
    rerender(<IconButton icon={Heart} ariaLabel="Filter" count={0} />)
    expect(screen.getByRole('button', { name: 'Filter' })).toHaveTextContent('')
  })

  it('is felt when it changes something, not when it only opens a page', async () => {
    vi.mocked(vibrate).mockClear()
    render(
      <>
        <IconButton icon={Heart} ariaLabel="Close" />
        <IconButton icon={Heart} ariaLabel="Like this beer" pressed={false} />
      </>,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(vibrate).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Like this beer' }))
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('tap')
  })
})

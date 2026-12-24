import { render, screen } from '@testing-library/react'
import { Heart } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { IconButton } from './IconButton'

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
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { GhostChip } from './GhostChip'

describe('GhostChip', () => {
  it('names what is missing, and cannot be pressed', async () => {
    const { container } = render(<GhostChip ariaLabel="Canette 50 cl, à trouver">50 cl</GhostChip>)
    expect(screen.getByRole('img', { name: 'Canette 50 cl, à trouver' })).toHaveTextContent('50 cl')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Cap } from './Cap'

describe('Cap', () => {
  it('carries what is written on it', () => {
    render(<Cap>47</Cap>)
    expect(screen.getByText('47')).toBeInTheDocument()
  })

  it.each(['brown', 'red', 'open', 'accent'] as const)('is accessible in %s', async (tone) => {
    const { container } = render(<Cap tone={tone}>47</Cap>)
    expect(await axe(container)).toHaveNoViolations()
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it.each([
    [0.55, '55'],
    [-1, '0'],
    [2, '100'],
  ])('turns a ratio of %s into %s percent', (ratio, percent) => {
    render(<ProgressBar ratio={ratio} ariaLabel="Level 10" />)
    expect(screen.getByRole('progressbar', { name: 'Level 10' })).toHaveAttribute(
      'aria-valuenow',
      percent,
    )
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<ProgressBar ratio={0.5} ariaLabel="Level 10" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

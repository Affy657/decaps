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
    expect(screen.getByRole('progressbar', { name: 'Level 10' })).toHaveAttribute('value', percent)
  })

  it('says its value in words when the share means something else', () => {
    render(<ProgressBar ratio={0.68} ariaLabel="Bitter" ariaValueText="3.4 out of 5" />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '3.4 out of 5')
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<ProgressBar ratio={0.5} ariaLabel="Level 10" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('the fill of ProgressBar', () => {
  it.each([
    [undefined, 0.5, '-100%'],
    [0.25, 0.5, '-50%'],
    [0, 0, '-100%'],
  ])('starts at %s to reach %s', (from, ratio, startsAt) => {
    const { container } = render(
      <ProgressBar ratio={ratio} ariaLabel="Level 10" {...(from !== undefined && { from })} />,
    )
    expect(container.querySelector('[style]')).toHaveStyle({ '--starts-at': startsAt })
  })
})

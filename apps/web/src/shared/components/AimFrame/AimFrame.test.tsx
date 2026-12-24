import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { AimFrame } from './AimFrame'

it('shows what waits inside the frame', async () => {
  const { container } = render(
    <AimFrame shape="code" sweeping>
      <p>Loading</p>
    </AimFrame>,
  )
  expect(screen.getByText('Loading')).toBeInTheDocument()
  expect(await axe(container)).toHaveNoViolations()
})

it('sweeps only while it looks for something', () => {
  const { container, rerender } = render(<AimFrame shape="code" sweeping />)
  expect(container.querySelector('.line')).toBeInTheDocument()
  rerender(<AimFrame shape="code" />)
  expect(container.querySelector('.line')).not.toBeInTheDocument()
})

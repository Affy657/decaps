import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { AimFrame } from './AimFrame'

it('shows what waits inside the frame', async () => {
  const { container } = render(
    <AimFrame sweeping>
      <p>Loading</p>
    </AimFrame>,
  )
  expect(screen.getByText('Loading')).toBeInTheDocument()
  expect(await axe(container)).toHaveNoViolations()
})

it('darkens nothing around a drawing', () => {
  const { container, rerender } = render(<AimFrame />)
  expect(container.querySelector('.drawn')).not.toBeInTheDocument()
  rerender(<AimFrame look="drawn" />)
  expect(container.querySelector('.drawn')).toBeInTheDocument()
})

it('sweeps only while it looks for something', () => {
  const { container, rerender } = render(<AimFrame sweeping />)
  expect(container.querySelector('.line')).toBeInTheDocument()
  rerender(<AimFrame />)
  expect(container.querySelector('.line')).not.toBeInTheDocument()
})

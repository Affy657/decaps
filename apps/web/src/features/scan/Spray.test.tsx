import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Spray } from './Spray'

it('is only a decoration, without any accessibility violation', async () => {
  const { container } = render(<Spray />)
  expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  expect(container.querySelectorAll('i').length).toBeGreaterThan(8)
  expect(await axe(container)).toHaveNoViolations()
})

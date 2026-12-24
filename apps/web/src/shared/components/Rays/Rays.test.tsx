import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Rays } from './Rays'

describe('Rays', () => {
  it('is only a decoration, without any accessibility violation', async () => {
    const { container } = render(<Rays moving />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })
})

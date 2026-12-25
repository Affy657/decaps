import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Burst } from './Burst'

describe('Burst', () => {
  it('is only a decoration, without any accessibility violation', async () => {
    const { container } = render(<Burst on />)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('goes off when it turns on, and is ready again once off', () => {
    const { container, rerender } = render(<Burst on={false} />)
    const atRest = container.firstElementChild?.className
    rerender(<Burst on />)
    expect(container.firstElementChild?.className).not.toBe(atRest)
    rerender(<Burst on={false} />)
    expect(container.firstElementChild?.className).toBe(atRest)
  })
})

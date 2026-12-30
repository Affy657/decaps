import { render } from '@testing-library/react'
import { act } from 'react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { endAnimation } from '@/shared/test/animation'
import { CapBurst } from './CapBurst'

function throwCaps() {
  const { container } = render(<CapBurst />)
  const burst = container.firstElementChild
  if (burst === null) throw new Error('No cap bursts.')
  return { container, burst }
}

describe('CapBurst', () => {
  it('is only a decoration, without any accessibility violation', async () => {
    const { container, burst } = throwCaps()
    expect(burst).toHaveAttribute('aria-hidden', 'true')
    expect(burst.querySelectorAll('svg').length).toBeGreaterThan(20)
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves the page once every cap has fallen', () => {
    const { container, burst } = throwCaps()
    const [cap] = burst.querySelectorAll('svg')
    act(() => {
      if (cap !== undefined) endAnimation(cap)
    })
    expect(container).not.toBeEmptyDOMElement()
    act(() => {
      endAnimation(burst)
    })
    expect(container).toBeEmptyDOMElement()
  })
})

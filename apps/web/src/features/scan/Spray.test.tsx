import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Spray } from './Spray'

describe('Spray', () => {
  it.each(['foam', 'caps'] as const)(
    'is only a decoration of %s, without any accessibility violation',
    async (matter) => {
      const { container } = render(<Spray of={matter} />)
      expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
      expect(container.querySelectorAll('i').length).toBeGreaterThan(8)
      expect(await axe(container)).toHaveNoViolations()
    },
  )
})

import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Badge } from './Badge'

describe('Badge', () => {
  it.each(['black', 'blonde', 'amber', 'red', 'brown', 'green'] as const)(
    'decorates a name in %s without being read aloud',
    async (color) => {
      const { container } = render(<Badge color={color}>A</Badge>)
      expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
      expect(container.firstElementChild).toHaveTextContent('A')
      expect(await axe(container)).toHaveNoViolations()
    },
  )
})

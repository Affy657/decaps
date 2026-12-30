import { render } from '@testing-library/react'
import { Hop } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { IconDisc } from './IconDisc'

describe('IconDisc', () => {
  it('stays a drawing that a screen reader skips', async () => {
    const { container } = render(<IconDisc icon={Hop} />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })
})

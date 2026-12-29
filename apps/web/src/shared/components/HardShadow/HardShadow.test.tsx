import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { HardShadow } from './HardShadow'

describe('HardShadow', () => {
  it('holds the shape again, unseen by a screen reader', () => {
    render(
      <HardShadow>
        <svg data-testid="shape" />
      </HardShadow>,
    )
    expect(screen.getByTestId('shape').parentElement).toHaveAttribute('aria-hidden', 'true')
  })
})

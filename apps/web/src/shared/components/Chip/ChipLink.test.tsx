import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { ChipLink } from './ChipLink'

describe('ChipLink', () => {
  it('leads to its page', async () => {
    const { container } = render(
      <MemoryRouter>
        <ChipLink to="/ambers" beerColor="amber">
          Amber
        </ChipLink>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Amber' })).toHaveAttribute('href', '/ambers')
    expect(await axe(container)).toHaveNoViolations()
  })
})

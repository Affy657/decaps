import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { ButtonLink } from './ButtonLink'

describe('ButtonLink', () => {
  it('leads somewhere, without any accessibility violation', async () => {
    const { container } = render(
      <MemoryRouter>
        <ButtonLink to="/collection">See the collection</ButtonLink>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'See the collection' })).toHaveAttribute(
      'href',
      '/collection',
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('takes the look of a secondary button, without any accessibility violation', async () => {
    const { container } = render(
      <MemoryRouter>
        <ButtonLink to="/collection" variant="secondary">
          See the collection
        </ButtonLink>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link').className).toContain('secondary')
    expect(await axe(container)).toHaveNoViolations()
  })
})

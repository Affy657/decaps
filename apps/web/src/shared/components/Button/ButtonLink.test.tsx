import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import styles from './Button.module.css'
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

  it('is a quiet exit next to a main button', () => {
    render(
      <MemoryRouter>
        <ButtonLink to="/collection" variant="ghost">
          Later
        </ButtonLink>
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: 'Later' })
    expect(link).toHaveClass(styles.ghost ?? '')
    expect(link).not.toHaveClass(styles.primary ?? '')
    expect(link).not.toHaveClass(styles.fullWidth ?? '')
  })

  it('says more than its short text to a screen reader', () => {
    render(
      <MemoryRouter>
        <ButtonLink to="/collection" variant="ghost" ariaLabel="Change the 33 cl bottle">
          Change
        </ButtonLink>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Change the 33 cl bottle' })).toHaveTextContent(
      'Change',
    )
  })
})

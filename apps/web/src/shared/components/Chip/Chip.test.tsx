import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Chip } from './Chip'

describe('Chip', () => {
  it('reports whether it is selected', () => {
    render(<Chip selected>Blonde</Chip>)
    expect(screen.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Chip onClick={onClick}>Blonde</Chip>)
    await userEvent.click(screen.getByRole('button', { name: 'Blonde' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each([true, false])('has no accessibility violation, filled: %s', async (filled) => {
    const { container } = render(
      <Chip beerColor="blonde" filled={filled}>
        Blonde
      </Chip>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})

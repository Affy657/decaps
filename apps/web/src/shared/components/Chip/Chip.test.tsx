import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Chip } from './Chip'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

describe('Chip', () => {
  it('reports whether it is selected', () => {
    render(<Chip selected>Blonde</Chip>)
    expect(screen.getByRole('button', { name: 'Blonde' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('can say more than it shows', () => {
    render(<Chip ariaLabel="Bouteille 33 cl">33 cl</Chip>)
    expect(screen.getByRole('button', { name: 'Bouteille 33 cl' })).toHaveTextContent('33 cl')
  })

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Chip onClick={onClick}>Blonde</Chip>)
    await userEvent.click(screen.getByRole('button', { name: 'Blonde' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it.each([undefined, 'blonde'] as const)('is checked once selected, color: %s', (beerColor) => {
    const { container, rerender } = render(<Chip {...(beerColor && { beerColor })}>Blonde</Chip>)
    expect(container.querySelector('svg')).toBeNull()
    rerender(
      <Chip selected {...(beerColor && { beerColor })}>
        Blonde
      </Chip>,
    )
    expect(container.querySelector('svg')).toBeInTheDocument()
    expect(container.querySelector('i')).toBeNull()
  })

  it('shows its icon until it is selected', () => {
    const icon = <b data-testid="icon" />
    const { rerender } = render(<Chip icon={icon}>Aimées</Chip>)
    expect(screen.getByTestId('icon')).toBeInTheDocument()
    rerender(
      <Chip icon={icon} selected>
        Aimées
      </Chip>,
    )
    expect(screen.queryByTestId('icon')).not.toBeInTheDocument()
  })

  it.each([true, false])('has no accessibility violation, selected: %s', async (selected) => {
    const { container } = render(
      <Chip beerColor="blonde" selected={selected}>
        Blonde
      </Chip>,
    )
    expect(await axe(container)).toHaveNoViolations()
  })

  it('is felt under the finger', async () => {
    render(<Chip>Blonde</Chip>)
    await userEvent.click(screen.getByRole('button', { name: 'Blonde' }))
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('tap')
  })
})

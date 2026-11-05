import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Button } from './Button'

describe('Button', () => {
  it('calls onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Valider</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('blocks clicks and announces itself while loading', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Valider
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Valider' })
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('defaults to type button so it never submits a form by accident', () => {
    render(<Button>Valider</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<Button>Valider</Button>)
    expect(await axe(container)).toHaveNoViolations()
  })
})

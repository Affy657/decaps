import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { Button } from './Button'

describe('Button', () => {
  it('calls onClick when pressed', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Confirm</Button>)
    await userEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('blocks clicks and announces itself while loading', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Confirm
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Confirm' })
    expect(button).toHaveAttribute('aria-busy', 'true')
    await userEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('defaults to type button so it never submits a form by accident', () => {
    render(<Button>Confirm</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('has no accessibility violation', async () => {
    const { container } = render(<Button>Confirm</Button>)
    expect(await axe(container)).toHaveNoViolations()
  })
})

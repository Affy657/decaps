import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { removeVibrator, stubVibrator } from '../../test/vibrator'
import { Toggle } from './Toggle'

describe('Toggle', () => {
  afterEach(removeVibrator)

  it('says whether it is on', async () => {
    const { container } = render(
      <>
        <Toggle ariaLabel="Sounds" on onChange={vi.fn()} />
        <Toggle ariaLabel="Vibrations" on={false} onChange={vi.fn()} />
      </>,
    )
    expect(screen.getByRole('switch', { name: 'Sounds' })).toBeChecked()
    expect(screen.getByRole('switch', { name: 'Vibrations' })).not.toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('asks for the other state, from a tap or the keyboard', async () => {
    const change = vi.fn()
    render(<Toggle ariaLabel="Sounds" on={false} onChange={change} />)
    await userEvent.click(screen.getByRole('switch'))
    await userEvent.keyboard(' ')
    expect(change.mock.calls).toEqual([[true], [true]])
  })

  it('is felt once the change is made, so that turning vibrations on is felt too', async () => {
    const steps: string[] = []
    stubVibrator().mockImplementation(() => steps.push('vibration') > 0)
    render(<Toggle ariaLabel="Sounds" on={false} onChange={() => steps.push('change')} />)
    await userEvent.click(screen.getByRole('switch'))
    expect(steps).toEqual(['change', 'vibration'])
  })

  it('is a real switch for the iPhone, which ticks by itself', () => {
    render(<Toggle ariaLabel="Sounds" on onChange={vi.fn()} />)
    expect(screen.getByRole('switch')).toHaveAttribute('switch')
  })
})

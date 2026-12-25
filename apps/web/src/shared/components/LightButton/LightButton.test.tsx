import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { withTexts } from '@/shared/test/withTexts'
import type { Light } from '@/shared/useLight'
import { LightButton } from './LightButton'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

function renderLight(light: Light) {
  const onToggle = vi.fn()
  return { onToggle, ...render(withTexts(<LightButton light={light} onToggle={onToggle} />)) }
}

describe('LightButton', () => {
  it.each([
    ['off', 'Allumer la lampe'],
    ['on', 'Éteindre la lampe'],
  ] as const)('says what it does when the lamp is %s', async (light, name) => {
    const { container, onToggle } = renderLight(light)
    await userEvent.click(screen.getByRole('button', { name }))
    expect(onToggle).toHaveBeenCalledOnce()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('stays away from a phone without a lamp', () => {
    renderLight('absent')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('is felt under the finger', async () => {
    renderLight('off')
    await userEvent.click(screen.getByRole('button'))
    expect(vibrate).toHaveBeenCalledWith('tap')
  })
})

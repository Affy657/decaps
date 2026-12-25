import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Hop } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { toIntensity, type Intensity } from '@/shared/domain/taste'
import { vibrate } from '@/shared/feedback/vibrations'
import { LevelScale } from './LevelScale'

vi.mock('@/shared/feedback/vibrations')

function renderScale(value: Intensity | null) {
  const onChange = vi.fn()
  const view = render(
    <LevelScale
      icon={Hop}
      name="Amère"
      value={value}
      formatLevel={(level) => `${level} sur 5`}
      onChange={onChange}
    />,
  )
  return { onChange, ...view }
}

describe('LevelScale', () => {
  it('names its five levels and starts without an answer', async () => {
    const { container } = renderScale(null)
    expect(screen.getByRole('radiogroup', { name: 'Amère' })).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(screen.queryByRole('radio', { checked: true })).not.toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('gives the level that was touched, and is felt', async () => {
    const { onChange } = renderScale(null)
    await userEvent.click(screen.getByRole('radio', { name: '4 sur 5' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith(4)
    expect(vibrate).toHaveBeenCalledExactlyOnceWith('tap')
  })

  it('takes the answer back when the same level is touched again', async () => {
    const { onChange } = renderScale(toIntensity(4))
    expect(screen.getByRole('radio', { name: '4 sur 5' })).toBeChecked()
    await userEvent.click(screen.getByRole('radio', { name: '4 sur 5' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith(null)
  })

  it('takes the answer back with the space bar on the chosen level only', () => {
    const { onChange } = renderScale(toIntensity(4))
    fireEvent.keyDown(screen.getByRole('radio', { name: '3 sur 5' }), { key: ' ' })
    fireEvent.keyDown(screen.getByRole('radio', { name: '4 sur 5' }), { key: 'Tab' })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.keyDown(screen.getByRole('radio', { name: '4 sur 5' }), { key: ' ' })
    expect(onChange).toHaveBeenCalledExactlyOnceWith(null)
  })
})

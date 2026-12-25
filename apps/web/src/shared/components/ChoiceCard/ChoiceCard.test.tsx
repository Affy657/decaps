import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Palette } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { ChoiceCard } from './ChoiceCard'
import { vibrate } from '@/shared/feedback/vibrations'

vi.mock('@/shared/feedback/vibrations')

function showChoices(onChoose: () => void = vi.fn()) {
  return render(
    <fieldset aria-label="Color">
      <ChoiceCard icon={Palette} group="color" chosen onChoose={vi.fn()}>
        Green
      </ChoiceCard>
      <ChoiceCard group="color" chosen={false} onChoose={onChoose}>
        Amber
      </ChoiceCard>
    </fieldset>,
  ).container
}

describe('ChoiceCard', () => {
  it('says which answer is chosen', async () => {
    const container = showChoices()
    expect(screen.getByRole('radio', { name: 'Green' })).toBeChecked()
    expect(screen.getByRole('radio', { name: 'Amber' })).not.toBeChecked()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('chooses the answer that is tapped', async () => {
    const choose = vi.fn()
    showChoices(choose)
    await userEvent.click(screen.getByRole('radio', { name: 'Amber' }))
    expect(choose).toHaveBeenCalledOnce()
  })

  it('is felt under the finger', async () => {
    showChoices()
    await userEvent.click(screen.getByRole('radio', { name: 'Amber' }))
    expect(vibrate).toHaveBeenCalledWith('tap')
  })
})

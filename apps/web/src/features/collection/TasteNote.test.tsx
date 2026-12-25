import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { toIntensity, UNKNOWN_TASTE, type Taste } from '@/shared/domain/taste'
import { withTexts } from '@/shared/test/withTexts'
import { TasteNote } from './TasteNote'

const BITTER: Taste = { ...UNKNOWN_TASTE, bitter: toIntensity(4) }

const level = (flavor: string, name: string) =>
  within(screen.getByRole('radiogroup', { name: flavor })).getByRole('radio', { name })

function open(taste: Taste) {
  const onDescribe = vi.fn()
  render(withTexts(<TasteNote taste={taste} onDescribe={onDescribe} />))
  return onDescribe
}

describe('TasteNote', () => {
  it('sends the five flavors at once, when they are confirmed', async () => {
    const onDescribe = open(UNKNOWN_TASTE)
    await userEvent.click(screen.getByRole('button', { name: 'Noter le goût' }))
    expect(await axe(document.body)).toHaveNoViolations()
    await userEvent.click(level('Amère', '4 sur 5'))
    await userEvent.click(level('Fruitée', '2 sur 5'))
    expect(onDescribe).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }))
    expect(onDescribe).toHaveBeenCalledExactlyOnceWith({
      ...BITTER,
      fruity: 2,
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('opens on what the member noted, and forgets a change that was not confirmed', async () => {
    const onDescribe = open(BITTER)
    const button = screen.getByRole('button', { name: 'Goût noté' })
    await userEvent.click(button)
    expect(level('Amère', '4 sur 5')).toBeChecked()
    await userEvent.click(level('Amère', '1 sur 5'))
    await userEvent.click(screen.getByRole('button', { name: 'Fermer' }))
    await userEvent.click(button)
    expect(level('Amère', '4 sur 5')).toBeChecked()
    expect(onDescribe).not.toHaveBeenCalled()
  })

  it('sends nothing when it is confirmed without a change', async () => {
    const onDescribe = open(BITTER)
    await userEvent.click(screen.getByRole('button', { name: 'Goût noté' }))
    await userEvent.click(screen.getByRole('button', { name: 'Valider' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onDescribe).not.toHaveBeenCalled()
  })
})

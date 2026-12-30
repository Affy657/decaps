import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { BeerFormat } from '@/shared/domain/format'
import { withTexts } from '@/shared/test/withTexts'
import { WhichFormat } from './WhichFormat'

function open(initialFormat: BeerFormat | null = null) {
  const onChoose = vi.fn()
  const { container } = render(
    withTexts(<WhichFormat initialFormat={initialFormat} onChoose={onChoose} onBack={vi.fn()} />),
  )
  return { container, onChoose }
}

const confirmation = () => screen.queryByRole('button', { name: 'Valider ce format' })
const choose = (name: string) => userEvent.click(screen.getByRole('radio', { name }))

describe('WhichFormat', () => {
  it('confirms the chosen format', async () => {
    const { container, onChoose } = open()
    expect(confirmation()).not.toBeInTheDocument()
    await choose('33 cl')
    await choose('Trapue')
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Valider ce format' }))
    expect(onChoose).toHaveBeenCalledWith('stubbyBottle33')
  })

  it('never confirms a choice that is out of sight', async () => {
    open('can13')
    expect(confirmation()).toBeInTheDocument()
    await choose('Fût')
    expect(confirmation()).not.toBeInTheDocument()
  })
})

import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import type { BeerFormat } from '@/shared/domain/format'
import { withTexts } from '@/shared/test/withTexts'
import { WhichFormat } from './WhichFormat'

const FAMILIES = ['Canettes', 'Bouteilles', 'Grands formats', 'Fûts']

function open(initialFormat: BeerFormat | null = null, isSending = false) {
  const onChoose = vi.fn()
  const { container } = render(
    withTexts(
      <WhichFormat
        initialFormat={initialFormat}
        isSending={isSending}
        onChoose={onChoose}
        onBack={vi.fn()}
      />,
    ),
  )
  return { container, onChoose }
}

const show = (family: string) => userEvent.click(screen.getByRole('button', { name: family }))
const shownFormats = () => screen.getAllByRole('radio').map((radio) => radio.closest('label'))

describe('WhichFormat', () => {
  it('starts with the usual formats, few enough to be seen at once', () => {
    open()
    expect(screen.getByRole('button', { name: 'Courants' })).toHaveAttribute('aria-pressed', 'true')
    expect(shownFormats()).toHaveLength(12)
    expect(screen.getByRole('radio', { name: '33 cl Bouteille' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: '50 cl Canette' })).toBeInTheDocument()
  })

  it.each(FAMILIES)('gives each format of the family %s a name of its own', async (family) => {
    open()
    await show(family)
    const names = shownFormats().map((label) => label?.textContent)
    expect(new Set(names).size).toBe(names.length)
  })

  it('chooses a rare format in its family', async () => {
    const { container, onChoose } = open()
    await show('Bouteilles')
    expect(screen.getByRole('group', { name: 'Bouteilles' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: '66 cl Bouteille' }))
    expect(await axe(container)).toHaveNoViolations()
    await userEvent.click(screen.getByRole('button', { name: 'Valider ce format' }))
    expect(onChoose).toHaveBeenCalledWith('bottle66')
  })

  it.each<[BeerFormat, string]>([
    ['bottle33', 'Courants'],
    ['can13', 'Canettes'],
    ['swingTopBottle45', 'Bouteilles'],
    ['plasticBottle150', 'Grands formats'],
    ['keg200', 'Fûts'],
  ])('opens on the family of the current format, %s', (format, family) => {
    open(format)
    expect(screen.getByRole('button', { name: family })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('radio', { checked: true })).toBeInTheDocument()
  })

  it('never confirms a choice that is out of sight', async () => {
    open('can13')
    await show('Fûts')
    expect(screen.queryByRole('button', { name: 'Valider ce format' })).not.toBeInTheDocument()
  })

  it('keeps the choice in another family that shows it too', async () => {
    open('bottle33')
    await show('Bouteilles')
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('33 cl Bouteille')
  })

  it('keeps the choice in view while it is sent', async () => {
    open('can13', true)
    await show('Fûts')
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('13,5 cl Canette')
  })
})
